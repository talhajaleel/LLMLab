import re
from typing import Dict, Any
import math
from collections import Counter


class MetricsService:
    """
    Service for calculating quality metrics on LLM responses.
    
    Metrics implemented:
    1. Response Length (words, characters, sentences)
    2. Readability Score (Flesch Reading Ease)
    3. Lexical Diversity (Type-Token Ratio)
    4. Sentiment Analysis (basic polarity)
    5. Information Density
    6. Relevance Score (keyword overlap with prompt)
    """
    
    def calculate_metrics(self, response_text: str, prompt: str = "") -> Dict[str, Any]:
        """
        Calculate comprehensive quality metrics for an LLM response.
        
        Args:
            response_text: The generated response
            prompt: The original prompt (for relevance calculation)
            
        Returns:
            Dictionary containing various quality metrics
        """
        metrics = {}
        
        # Basic length metrics
        metrics.update(self._calculate_length_metrics(response_text))
        
        # Readability score (Flesch Reading Ease)
        metrics["readability_score"] = self._calculate_readability(response_text)
        
        # Lexical diversity (Type-Token Ratio)
        metrics["lexical_diversity"] = self._calculate_lexical_diversity(response_text)
        
        # Sentiment polarity
        metrics["sentiment_polarity"] = self._calculate_sentiment(response_text)
        
        # Information density
        metrics["information_density"] = self._calculate_information_density(response_text)
        
        # Relevance to prompt (if provided)
        if prompt:
            metrics["relevance_score"] = self._calculate_relevance(response_text, prompt)
        
        # Overall quality score (composite)
        metrics["quality_score"] = self._calculate_quality_score(metrics)
        
        return metrics
    
    def _calculate_length_metrics(self, text: str) -> Dict[str, int]:
        """Calculate basic length metrics."""
        words = text.split()
        sentences = re.split(r'[.!?]+', text)
        sentences = [s for s in sentences if s.strip()]
        
        return {
            "word_count": len(words),
            "character_count": len(text),
            "sentence_count": len(sentences),
            "avg_word_length": round(sum(len(w) for w in words) / len(words), 2) if words else 0
        }
    
    def _calculate_readability(self, text: str) -> float:
        """
        Calculate Flesch Reading Ease score.
        
        Formula: 206.835 - 1.015 * (words/sentences) - 84.6 * (syllables/words)
        
        Score interpretation:
        90-100: Very easy to read
        60-70: Easy to read
        30-50: Difficult to read
        0-30: Very difficult to read
        
        Rationale: Readability is crucial for user-facing LLM outputs. This metric
        helps identify whether responses are appropriately accessible for the target audience.
        """
        words = text.split()
        if not words:
            return 0.0
        
        sentences = re.split(r'[.!?]+', text)
        sentences = [s for s in sentences if s.strip()]
        
        if not sentences:
            return 0.0
        
        # Estimate syllables (simple approximation)
        syllables = sum(self._count_syllables(word) for word in words)
        
        # Flesch Reading Ease
        if len(words) > 0 and len(sentences) > 0:
            score = 206.835 - 1.015 * (len(words) / len(sentences)) - 84.6 * (syllables / len(words))
            return round(max(0, min(100, score)), 2)  # Clamp between 0-100
        
        return 0.0
    
    def _count_syllables(self, word: str) -> int:
        """Estimate syllable count in a word (simple approximation)."""
        word = word.lower()
        count = 0
        vowels = "aeiouy"
        previous_was_vowel = False
        
        for char in word:
            is_vowel = char in vowels
            if is_vowel and not previous_was_vowel:
                count += 1
            previous_was_vowel = is_vowel
        
        # Adjust for silent 'e'
        if word.endswith('e'):
            count -= 1
        
        # Every word has at least one syllable
        if count == 0:
            count = 1
        
        return count
    
    def _calculate_lexical_diversity(self, text: str) -> float:
        """
        Calculate Type-Token Ratio (TTR) - measure of vocabulary diversity.
        
        TTR = (unique words) / (total words)
        
        Rationale: Lexical diversity indicates vocabulary richness and prevents
        repetitive responses. Higher scores suggest more varied and interesting content.
        """
        words = [w.lower() for w in re.findall(r'\b\w+\b', text)]
        if not words:
            return 0.0
        
        unique_words = len(set(words))
        total_words = len(words)
        
        return round(unique_words / total_words, 3)
    
    def _calculate_sentiment(self, text: str) -> float:
        """
        Calculate basic sentiment polarity (-1 to 1).
        
        Uses simple positive/negative word counting.
        
        Rationale: Sentiment analysis helps identify the tone of responses,
        which can be important for customer-facing applications or content
        that needs to maintain a specific emotional tenor.
        """
        # Simple positive and negative word lists
        positive_words = {
            'good', 'great', 'excellent', 'amazing', 'wonderful', 'fantastic',
            'positive', 'best', 'better', 'love', 'perfect', 'superior',
            'beneficial', 'advantage', 'success', 'successful', 'helpful',
            'effective', 'efficient', 'optimal', 'ideal', 'valuable'
        }
        
        negative_words = {
            'bad', 'poor', 'terrible', 'awful', 'horrible', 'negative',
            'worst', 'worse', 'hate', 'difficult', 'problem', 'issue',
            'error', 'fail', 'failure', 'ineffective', 'inefficient',
            'suboptimal', 'limited', 'limitation', 'disadvantage', 'lacking'
        }
        
        words = [w.lower() for w in re.findall(r'\b\w+\b', text)]
        
        positive_count = sum(1 for w in words if w in positive_words)
        negative_count = sum(1 for w in words if w in negative_words)
        
        total_sentiment_words = positive_count + negative_count
        
        if total_sentiment_words == 0:
            return 0.0
        
        polarity = (positive_count - negative_count) / total_sentiment_words
        return round(polarity, 3)
    
    def _calculate_information_density(self, text: str) -> float:
        """
        Calculate information density (ratio of content words to function words).
        
        Rationale: Information density measures how much meaningful content
        is packed into the response. Higher density means more informative content
        relative to grammatical filler words.
        """
        # Function words (common, low-information words)
        function_words = {
            'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to',
            'for', 'of', 'with', 'by', 'from', 'as', 'is', 'are', 'was',
            'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do',
            'does', 'did', 'will', 'would', 'should', 'could', 'may',
            'might', 'must', 'can', 'this', 'that', 'these', 'those'
        }
        
        words = [w.lower() for w in re.findall(r'\b\w+\b', text)]
        
        if not words:
            return 0.0
        
        content_words = sum(1 for w in words if w not in function_words)
        
        return round(content_words / len(words), 3)
    
    def _calculate_relevance(self, response_text: str, prompt: str) -> float:
        """
        Calculate relevance score based on keyword overlap with prompt.
        
        Rationale: This metric measures how well the response addresses the
        original prompt by analyzing shared vocabulary and concepts. Essential
        for ensuring responses stay on-topic.
        """
        # Extract meaningful words (exclude very common words)
        stop_words = {
            'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
            'of', 'with', 'by', 'from', 'as', 'is', 'are', 'was', 'were'
        }
        
        prompt_words = set(w.lower() for w in re.findall(r'\b\w+\b', prompt) 
                          if w.lower() not in stop_words and len(w) > 2)
        response_words = set(w.lower() for w in re.findall(r'\b\w+\b', response_text)
                            if w.lower() not in stop_words and len(w) > 2)
        
        if not prompt_words:
            return 0.5  # Neutral if no keywords in prompt
        
        # Calculate Jaccard similarity
        intersection = len(prompt_words & response_words)
        union = len(prompt_words | response_words)
        
        if union == 0:
            return 0.0
        
        return round(intersection / union, 3)
    
    def _calculate_quality_score(self, metrics: Dict[str, Any]) -> float:
        """
        Calculate composite quality score (0-100).
        
        Weighted combination of multiple metrics:
        - Readability: 25%
        - Lexical Diversity: 20%
        - Information Density: 20%
        - Relevance: 25%
        - Length appropriateness: 10%
        
        Rationale: A composite score provides a single, actionable metric
        for comparing responses. The weights prioritize readability and
        relevance as key indicators of response quality.
        """
        score = 0.0
        
        # Readability (0-100 scale, normalize to 0-1)
        readability_normalized = metrics.get("readability_score", 50) / 100
        score += readability_normalized * 0.25
        
        # Lexical Diversity (0-1 scale)
        score += metrics.get("lexical_diversity", 0.5) * 0.20
        
        # Information Density (0-1 scale)
        score += metrics.get("information_density", 0.5) * 0.20
        
        # Relevance (0-1 scale)
        score += metrics.get("relevance_score", 0.5) * 0.25
        
        # Length appropriateness (prefer 50-300 words)
        word_count = metrics.get("word_count", 0)
        if 50 <= word_count <= 300:
            length_score = 1.0
        elif word_count < 50:
            length_score = word_count / 50
        else:
            length_score = max(0, 1 - (word_count - 300) / 300)
        
        score += length_score * 0.10
        
        return round(score * 100, 2)  # Convert to 0-100 scale

