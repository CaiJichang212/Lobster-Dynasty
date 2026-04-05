from abc import ABC, abstractmethod
from typing import Any

from pydantic import BaseModel

from app.core.llm import llm_manager
from app.models.official import Official


class BaseAgent(ABC, BaseModel):
    class Config:
        arbitrary_types_allowed = True

    official: Official
    dept_name: str = ""

    @property
    def name(self) -> str:
        return self.official.name

    @property
    def title(self) -> str:
        return self.official.title

    @property
    def role(self) -> str:
        return self.official.role

    def get_ability(self, ability_name: str) -> int:
        return getattr(self.official, ability_name, 50)

    def calculate_modifier(self, base_value: float, ability_name: str) -> float:
        ability = self.get_ability(ability_name)
        modifier = 1.0 + (ability - 50) / 100.0
        return base_value * modifier

    def consume_stamina(self, amount: int) -> bool:
        if self.official.stamina < amount:
            return False
        self.official.stamina -= amount
        return True

    def restore_stamina(self, amount: int) -> None:
        self.official.stamina = min(
            self.official.stamina + amount,
            self.official.max_stamina
        )

    def gain_exp(self, amount: int) -> bool:
        self.official.exp += amount
        leveled_up = False
        while self.official.exp >= self.official.max_exp:
            self.official.exp -= self.official.max_exp
            self.official.level += 1
            self.official.max_exp = int(self.official.max_exp * 1.5)
            leveled_up = True
        return leveled_up

    @abstractmethod
    def get_dialogue(self, context: str) -> str:
        pass

    def speak(self, message: str) -> dict[str, Any]:
        return {
            "speaker": self.name,
            "title": self.title,
            "dept": self.dept_name,
            "message": message
        }

    async def ask_llm(self, prompt: str) -> str:
        return await llm_manager.invoke(prompt)

    def is_llm_available(self) -> bool:
        return llm_manager.is_available()
