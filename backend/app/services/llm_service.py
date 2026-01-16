from typing import List, Dict, Any, Optional

from app.config import settings


class LLMService:
    def __init__(self):
        self.provider = settings.default_llm_provider
        self._openai_client = None
        self._genai = None
    
    @property
    def openai_client(self):
        if self._openai_client is None:
            from openai import OpenAI
            self._openai_client = OpenAI(api_key=settings.openai_api_key)
        return self._openai_client
    
    @property
    def genai(self):
        if self._genai is None:
            import google.generativeai as genai
            genai.configure(api_key=settings.google_api_key)
            self._genai = genai
        return self._genai
    
    async def generate(
        self,
        prompt: str,
        system_prompt: str = "You are a helpful AI assistant.",
        model: str = None,
        temperature: float = 0.7,
        max_tokens: int = 2048,
        context: Optional[str] = None
    ) -> str:
        """Generate a response from the LLM"""
        
        # Determine provider from model name
        provider = self.provider
        if model:
            if model.startswith("gpt"):
                provider = "openai"
            elif model.startswith("gemini") or model.startswith("claude"):
                provider = "gemini"
        
        # Build the full prompt with context
        full_prompt = prompt
        if context:
            full_prompt = f"""Context information:
{context}

Based on the above context, please answer the following question:
{prompt}"""
        
        if provider == "openai":
            return await self._generate_openai(
                prompt=full_prompt,
                system_prompt=system_prompt,
                model=model or "gpt-4",
                temperature=temperature,
                max_tokens=max_tokens
            )
        elif provider == "gemini":
            return await self._generate_gemini(
                prompt=full_prompt,
                system_prompt=system_prompt,
                model=model or "gemini-pro",
                temperature=temperature,
                max_tokens=max_tokens
            )
        else:
            raise ValueError(f"Unknown LLM provider: {provider}")
    
    async def _generate_openai(
        self,
        prompt: str,
        system_prompt: str,
        model: str,
        temperature: float,
        max_tokens: int
    ) -> str:
        """Generate using OpenAI"""
        response = self.openai_client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": prompt}
            ],
            temperature=temperature,
            max_tokens=max_tokens
        )
        return response.choices[0].message.content
    
    async def _generate_gemini(
        self,
        prompt: str,
        system_prompt: str,
        model: str,
        temperature: float,
        max_tokens: int
    ) -> str:
        """Generate using Google Gemini"""
        # Map model names
        model_map = {
            "gemini-pro": "gemini-pro",
            "gemini-1.5-pro": "gemini-1.5-pro",
            "claude-3-opus": "gemini-pro",  # Fallback
            "claude-3-sonnet": "gemini-pro"  # Fallback
        }
        actual_model = model_map.get(model, "gemini-pro")
        
        genai_model = self.genai.GenerativeModel(
            model_name=actual_model,
            system_instruction=system_prompt
        )
        
        generation_config = self.genai.GenerationConfig(
            temperature=temperature,
            max_output_tokens=max_tokens
        )
        
        response = genai_model.generate_content(
            prompt,
            generation_config=generation_config
        )
        
        return response.text
