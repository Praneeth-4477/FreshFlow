import json
from typing import Literal, Dict, Any, List
from pydantic import BaseModel, Field

class LLMDecisionOutput(BaseModel):
    selected_action: str = Field(description="The action key chosen (e.g., REDISTRIBUTE, DISCOUNT, HOLD, REORDER)")
    justification: str = Field(description="A 1-2 sentence human-readable explanation of why this action was selected, based on the provided metrics and constraints.")


class MockLLM:
    def __init__(self, **kwargs):
        pass
        
    def with_structured_output(self, schema):
        self.schema = schema
        return self
        
    def invoke(self, prompt: str) -> LLMDecisionOutput:
        # Simple mock logic that mimics structured output handling
        # We parse the prompt string to find candidates
        # For our demo, we just statically return REDISTRIBUTE if available, else HOLD.
        selected = "HOLD"
        just_msg = "Hold inventory due to lack of better options."
        
        lower_prompt = prompt.lower()
        if "redistribute" in lower_prompt:
            selected = "REDISTRIBUTE"
            just_msg = "Redistribution offers the best balance of reducing waste and preventing stockouts with feasible transport."
        elif "discount" in lower_prompt:
            selected = "DISCOUNT"
            just_msg = "Discounting locally to accelerate sales before expiration."
            
        return LLMDecisionOutput(
            selected_action=selected,
            justification=f"[MOCK LLM] {just_msg}"
        )


def get_llm_chain(provider: str) -> Any:
    """
    Returns an LLM instance capable of structured output based on the configured provider.
    """
    if provider.lower() == "openai":
        from langchain_openai import ChatOpenAI
        # In a real app we would ensure settings.LLM_API_KEY is loaded etc.
        # Uses standard env var OPENAI_API_KEY if not explicitly passed
        llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
        return llm.with_structured_output(LLMDecisionOutput)
    else:
        # Default to mock
        return MockLLM().with_structured_output(LLMDecisionOutput)
