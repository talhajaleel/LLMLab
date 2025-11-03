import os
import random
from typing import Dict, Any
import httpx
import google.generativeai as genai
from google.generativeai.types import HarmCategory, HarmBlockThreshold

class LLMService:
    """Service for interacting with LLM APIs."""
    
    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY", "")
        self.use_mock = not self.api_key or os.getenv("USE_MOCK_LLM", "false").lower() == "true"
        
        # Debug logging
        print(f"[LLM Service] API Key present: {bool(self.api_key)}")
        print(f"[LLM Service] USE_MOCK_LLM env: {os.getenv('USE_MOCK_LLM', 'not set')}")
        print(f"[LLM Service] Using mock mode: {self.use_mock}")
        
        if not self.use_mock:
            genai.configure(api_key=self.api_key)
            print(f"[LLM Service] Gemini API configured successfully")
    
    async def generate(
        self,
        prompt: str,
        model: str = "gemini-2.0-flash-exp",
        temperature: float = 0.7,
        max_tokens: int = 4096,
        top_p: float = 1.0,
        top_k: int = None,
        presence_penalty: float = None,
        frequency_penalty: float = None
    ) -> Dict[str, Any]:
        """
        Generate a response from the LLM.
        
        Args:
            prompt: The input prompt
            model: Model identifier (default: gemini-2.0-flash-exp)
            temperature: Sampling temperature (0.0-2.0)
            max_tokens: Maximum tokens in response (default: 4096)
            top_p: Nucleus sampling parameter (0.0-1.0)
            top_k: Top-k sampling parameter (optional)
            presence_penalty: Presence penalty (-2.0 to 2.0, optional)
            frequency_penalty: Frequency penalty (-2.0 to 2.0, optional)
            
        Returns:
            Dictionary with 'text' and 'usage' keys
        """
        if self.use_mock or model == "mock":
            return self._generate_mock_response(prompt, temperature, max_tokens)
        
        try:
            print(f"[LLM Service] Attempting to use model: {model}")
            
            # Initialize Gemini model
            gemini_model = genai.GenerativeModel(model)
            
            # Configure generation parameters (only include non-None values)
            config_params = {
                "temperature": temperature,
                "top_p": top_p,
                "max_output_tokens": max_tokens,
            }
            
            if top_k is not None:
                config_params["top_k"] = top_k
            if presence_penalty is not None:
                config_params["presence_penalty"] = presence_penalty
            if frequency_penalty is not None:
                config_params["frequency_penalty"] = frequency_penalty
                
            generation_config = genai.GenerationConfig(**config_params)
            
            # Configure safety settings - explicitly disable all safety filters
            # Using proper HarmBlockThreshold enum
            safety_settings = {
                HarmCategory.HARM_CATEGORY_HARASSMENT: HarmBlockThreshold.BLOCK_NONE,
                HarmCategory.HARM_CATEGORY_HATE_SPEECH: HarmBlockThreshold.BLOCK_NONE,
                HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT: HarmBlockThreshold.BLOCK_NONE,
                HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT: HarmBlockThreshold.BLOCK_NONE,
            }
            
            # Generate response
            response = gemini_model.generate_content(
                prompt,
                generation_config=generation_config,
                safety_settings=safety_settings
            )
            
            # Check if response was blocked or has no content
            if not response.candidates:
                raise ValueError("No response candidates returned from API")
            
            candidate = response.candidates[0]
            
            # Check finish reason and handle appropriately
            finish_reason_map = {
                0: "UNSPECIFIED",
                1: "STOP",  # Normal completion
                2: "MAX_TOKENS",  # Hit token limit
                3: "SAFETY",  # Blocked by safety
                4: "RECITATION",
                5: "OTHER"
            }
            
            finish_reason = None
            if hasattr(candidate, 'finish_reason'):
                finish_reason = candidate.finish_reason
                reason_name = finish_reason_map.get(finish_reason, "UNKNOWN")
                print(f"[LLM Service] Finish reason: {finish_reason} ({reason_name})")
                
                # Handle MAX_TOKENS - warn but try to extract partial content
                if finish_reason == 2:
                    print(f"[LLM Service] Warning: Response hit max_tokens limit. Response may be truncated.")
                
                # Handle SAFETY blocks
                if finish_reason == 3:
                    safety_info = []
                    if hasattr(candidate, 'safety_ratings'):
                        for rating in candidate.safety_ratings:
                            safety_info.append(f"{rating.category}: {rating.probability}")
                    error_msg = f"Content blocked by safety filters.\nSafety ratings: {safety_info}"
                    print(f"[LLM Service] {error_msg}")
                    raise ValueError(error_msg)
            
            # Extract text from response safely
            response_text = None
            try:
                response_text = response.text
            except (ValueError, AttributeError) as e:
                print(f"[LLM Service] Failed to get response.text: {e}")
                # If response.text fails, try to get content from parts
                if candidate.content and candidate.content.parts:
                    try:
                        response_text = "".join([part.text for part in candidate.content.parts if hasattr(part, 'text')])
                    except Exception as e2:
                        print(f"[LLM Service] Failed to extract from parts: {e2}")
                
                # If still no text and finish_reason is MAX_TOKENS, it's a known issue
                if not response_text:
                    if finish_reason == 2:
                        # MAX_TOKENS with no content - this is a Gemini API issue
                        print(f"[LLM Service] MAX_TOKENS hit with no valid content. Falling back to mock.")
                        return self._generate_mock_response(prompt, temperature, max_tokens)
                    else:
                        raise ValueError(f"No text content in response. Finish reason: {finish_reason}, Error: {str(e)}")
            
            print(f"[LLM Service] Successfully generated response with {model}")
            
            # Estimate token usage (Gemini doesn't always provide exact counts)
            prompt_tokens = len(prompt.split())
            completion_tokens = len(response_text.split())
            
            return {
                "text": response_text,
                "usage": {
                    "prompt_tokens": prompt_tokens,
                    "completion_tokens": completion_tokens,
                    "total_tokens": prompt_tokens + completion_tokens
                }
            }
        except Exception as e:
            # Fallback to mock on error
            print(f"[LLM Service] Error with model '{model}': {e}")
            print(f"[LLM Service] Falling back to mock response")
            return self._generate_mock_response(prompt, temperature, max_tokens)
    
    def list_available_models(self) -> list:
        """
        List all models available via the Gemini API.
        
        Returns:
            List of available model names
        """
        if self.use_mock:
            return ["mock"]
        
        try:
            models = genai.list_models()
            available_models = []
            for model in models:
                # Only include models that support generateContent
                if 'generateContent' in model.supported_generation_methods:
                    available_models.append(model.name.replace('models/', ''))
            print(f"[LLM Service] Available models: {available_models}")
            return available_models
        except Exception as e:
            print(f"[LLM Service] Error listing models: {e}")
            return []
    
    def _generate_mock_response(
        self,
        prompt: str,
        temperature: float,
        max_tokens: int
    ) -> Dict[str, Any]:
        """
        Generate a mock response for demonstration purposes.
        """
        # Simulate temperature effect on response variability
        responses = [
            f"This is a mock response to your prompt: '{prompt[:50]}...'. "
            f"The temperature setting ({temperature}) affects response creativity. "
            f"Higher temperatures lead to more diverse outputs, while lower temperatures "
            f"produce more focused and deterministic responses. This mock system demonstrates "
            f"how different parameters influence the quality and characteristics of LLM outputs.",
            
            f"Mock LLM response generated with temperature={temperature}. "
            f"Your prompt was: '{prompt[:50]}...'. In a production environment, this would be "
            f"replaced with actual API calls to services like OpenAI, Anthropic, or other LLM providers. "
            f"The max_tokens parameter ({max_tokens}) controls response length, helping manage costs "
            f"and ensure concise outputs.",
            
            f"Generated response for prompt: '{prompt[:50]}...'. Temperature: {temperature}. "
            f"This mock demonstrates the experiment platform's capabilities. Each parameter combination "
            f"yields unique responses. Lower temperatures (0.1-0.3) are ideal for factual tasks, "
            f"while higher values (0.7-1.0) encourage creativity. The platform calculates various "
            f"quality metrics to help you identify optimal parameter settings for your use case.",
        ]
        
        # Select response based on temperature (simulate variability)
        response_idx = int(temperature * 10) % len(responses)
        base_response = responses[response_idx]
        
        # Simulate token limit
        words = base_response.split()
        token_limit = min(len(words), max_tokens // 4)  # Rough approximation
        truncated_response = " ".join(words[:token_limit])
        
        # Add some randomness for different parameters
        if temperature > 0.7:
            truncated_response += f" [Creative mode: temperature={temperature}]"
        elif temperature < 0.3:
            truncated_response += f" [Deterministic mode: temperature={temperature}]"
        
        return {
            "text": truncated_response,
            "usage": {
                "prompt_tokens": len(prompt.split()),
                "completion_tokens": len(truncated_response.split()),
                "total_tokens": len(prompt.split()) + len(truncated_response.split())
            }
        }

