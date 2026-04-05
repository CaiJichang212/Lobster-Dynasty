from typing import Any, Optional

from app.core.config import settings


class LLMManager:
    _instance: Optional["LLMManager"] = None
    _llm: Any = None

    def __new__(cls) -> "LLMManager":
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    @property
    def llm(self) -> Any:
        if self._llm is None:
            self._llm = self._create_llm()
        return self._llm

    def _create_llm(self) -> Any:
        if settings.MODELSCOPE_API_KEY:
            return self._create_qwen_llm()
        elif settings.OPENAI_API_KEY:
            return self._create_openai_llm()
        else:
            return None

    def _create_qwen_llm(self) -> Any:
        try:
            from langchain_qwq import ChatQwQ

            return ChatQwQ(
                model=settings.QWEN_MODEL_NAME,
                api_key=settings.MODELSCOPE_API_KEY,
                base_url=settings.MODELSCOPE_API_BASE,
                max_tokens=settings.QWEN_MAX_TOKENS,
                temperature=settings.QWEN_TEMPERATURE,
                top_p=settings.QWEN_TOP_P,
                presence_penalty=settings.QWEN_PRESENCE_PENALTY,
                extra_body={
                    "top_k": 20,
                    "min_p": 0.0,
                    "repetition_penalty": 1.0,
                },
            )
        except ImportError:
            return None

    def _create_openai_llm(self) -> Any:
        try:
            from langchain_openai import ChatOpenAI

            return ChatOpenAI(
                model="gpt-4",
                api_key=settings.OPENAI_API_KEY,
                temperature=0.7,
            )
        except ImportError:
            return None

    def is_available(self) -> bool:
        return self.llm is not None

    async def invoke(self, prompt: str) -> str:
        if not self.is_available():
            return self._mock_response(prompt)

        try:
            response = await self.llm.ainvoke(prompt)
            return response.content if hasattr(response, "content") else str(response)
        except Exception as e:
            return f"LLM调用失败: {str(e)}"

    def _mock_response(self, prompt: str) -> str:
        if "方案" in prompt or "规划" in prompt:
            return "建议采用稳健方案，分三步执行，预计消耗金币200，风险较低。"
        elif "审议" in prompt or "审核" in prompt:
            return "方案整体可行，但需注意资源调配问题，建议增加备用方案。"
        elif "执行" in prompt:
            return "执行顺利，各项指标正常，任务完成度良好。"
        else:
            return "臣已阅，请陛下定夺。"


llm_manager = LLMManager()
