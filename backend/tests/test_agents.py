import pytest
from backend.app.services.agents import ResponseAgent, ReasoningAgent

def test_reasoning_agent():
    assert ReasoningAgent.analyze("what should I learn next?", {}) == "RECOMMEND"
    assert ReasoningAgent.analyze("how does kubernetes work?", {}) == "CHAT"

def test_summarize_conversation():
    short_msg = "hello"
    assert ResponseAgent.summarize_conversation([{"role": "user", "content": short_msg}]) == "hello"
