from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uvicorn
from datetime import datetime
import json
import os
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

from services.llm_service import LLMService
from services.metrics_service import MetricsService
from database.db import Database

app = FastAPI(title="LLM Experiment Platform", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "*"],  # Update for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
llm_service = LLMService()
metrics_service = MetricsService()
db = Database()


# Pydantic models
class ParameterRange(BaseModel):
    temperature: List[float] = Field(default=[0.7], description="Temperature values (0.0-2.0)")
    max_tokens: List[int] = Field(default=[150], description="Max output tokens")
    top_p: List[float] = Field(default=[1.0], description="Top P values (0.0-1.0)")
    top_k: Optional[List[int]] = Field(default=None, description="Top K values (optional)")
    presence_penalty: Optional[List[float]] = Field(default=None, description="Presence penalty (-2.0 to 2.0, optional)")
    frequency_penalty: Optional[List[float]] = Field(default=None, description="Frequency penalty (-2.0 to 2.0, optional)")


class ExperimentRequest(BaseModel):
    prompt: str
    parameter_ranges: ParameterRange
    model: str = "gemini-2.0-flash-exp"


class ExperimentResponse(BaseModel):
    id: int
    prompt: str
    timestamp: str
    results: List[Dict[str, Any]]


@app.get("/")
async def root():
    return {"message": "LLM Experiment Platform API", "version": "1.0.0"}


@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}


@app.post("/api/experiments", response_model=ExperimentResponse)
async def create_experiment(request: ExperimentRequest):
    """
    Create a new experiment by generating LLM responses with different parameter combinations.
    """
    try:
        results = []
        
        # Prepare parameter lists (use single value if None)
        top_k_values = request.parameter_ranges.top_k or [None]
        presence_penalty_values = request.parameter_ranges.presence_penalty or [None]
        frequency_penalty_values = request.parameter_ranges.frequency_penalty or [None]
        
        # Generate all parameter combinations
        for temperature in request.parameter_ranges.temperature:
            for max_tokens in request.parameter_ranges.max_tokens:
                for top_p in request.parameter_ranges.top_p:
                    for top_k in top_k_values:
                        for presence_penalty in presence_penalty_values:
                            for frequency_penalty in frequency_penalty_values:
                                params = {
                                    "temperature": temperature,
                                    "max_tokens": max_tokens,
                                    "top_p": top_p
                                }
                                
                                # Add optional parameters if specified
                                if top_k is not None:
                                    params["top_k"] = top_k
                                if presence_penalty is not None:
                                    params["presence_penalty"] = presence_penalty
                                if frequency_penalty is not None:
                                    params["frequency_penalty"] = frequency_penalty
                                
                                # Generate LLM response
                                llm_response = await llm_service.generate(
                                    prompt=request.prompt,
                                    model=request.model,
                                    **params
                                )
                                
                                # Calculate quality metrics
                                metrics = metrics_service.calculate_metrics(
                                    response_text=llm_response["text"],
                                    prompt=request.prompt
                                )
                                
                                results.append({
                                    "parameters": params,
                                    "response": llm_response["text"],
                                    "metrics": metrics,
                                    "model": request.model,
                                    "usage": llm_response.get("usage", {})
                                })
        
        # Save to database
        experiment_id = db.save_experiment(
            prompt=request.prompt,
            model=request.model,
            results=results
        )
        
        return ExperimentResponse(
            id=experiment_id,
            prompt=request.prompt,
            timestamp=datetime.utcnow().isoformat(),
            results=results
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating experiment: {str(e)}")


@app.get("/api/experiments")
async def get_experiments(limit: int = 50, offset: int = 0):
    """
    Retrieve all experiments with pagination.
    """
    try:
        experiments = db.get_experiments(limit=limit, offset=offset)
        return {"experiments": experiments, "count": len(experiments)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching experiments: {str(e)}")


@app.get("/api/experiments/{experiment_id}")
async def get_experiment(experiment_id: int):
    """
    Retrieve a specific experiment by ID.
    """
    try:
        experiment = db.get_experiment(experiment_id)
        if not experiment:
            raise HTTPException(status_code=404, detail="Experiment not found")
        return experiment
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching experiment: {str(e)}")


@app.delete("/api/experiments/{experiment_id}")
async def delete_experiment(experiment_id: int):
    """
    Delete an experiment by ID.
    """
    try:
        success = db.delete_experiment(experiment_id)
        if not success:
            raise HTTPException(status_code=404, detail="Experiment not found")
        return {"message": "Experiment deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting experiment: {str(e)}")


@app.get("/api/models")
async def get_available_models():
    """
    Get list of available LLM models (curated lite/flash models only).
    """
    # Curated list - only working models
    curated_models = [
        {"id": "gemini-2.0-flash-exp", "name": "Gemini 2.0 Flash (Experimental)", "provider": "Google", "description": "Experimental features, fast responses"},
        {"id": "mock", "name": "Mock Model (Demo)", "provider": "Internal", "description": "For testing without API calls"}
    ]
    
    # Verify which models are actually available from the API
    try:
        available_model_ids = llm_service.list_available_models()
        
        # Filter curated models to only include available ones
        verified_models = []
        for model in curated_models:
            if model["id"] == "mock" or model["id"] in available_model_ids:
                verified_models.append(model)
        
        # If no models are available, return the curated list anyway (API might be down)
        if not verified_models:
            print("[Warning] No models verified from API, returning curated list")
            return {"models": curated_models}
        
        return {"models": verified_models}
        
    except Exception as e:
        # Fallback to curated list if API call fails
        print(f"Error verifying available models: {e}")
        return {"models": curated_models}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

