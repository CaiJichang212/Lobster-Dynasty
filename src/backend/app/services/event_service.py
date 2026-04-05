import random
from typing import Optional

from sqlalchemy.orm import Session

from app.models.event import GameEvent
from app.models.game_state import GameState
from app.models.official import Official


class EventService:
    RANDOM_EVENT_TEMPLATES = [
        {
            "id": "event_flood",
            "title": "水患突发",
            "description": "连日暴雨，黄河决堤，沿岸百姓受灾严重。",
            "event_type": "disaster",
            "icon": "🌊",
            "options": [
                {
                    "text": "立即拨款赈灾",
                    "effects": {
                        "resources": {"gold": -100, "prestige": 10, "stability": 5},
                    },
                },
                {
                    "text": "调派官员治理",
                    "effects": {
                        "resources": {"gold": -50, "stability": -5},
                    },
                },
                {
                    "text": "暂缓处理",
                    "effects": {
                        "resources": {"prestige": -15, "stability": -20},
                    },
                },
            ],
        },
        {
            "id": "event_drought",
            "title": "旱灾预警",
            "description": "数月无雨，农田干裂，秋收堪忧。",
            "event_type": "disaster",
            "icon": "☀️",
            "options": [
                {
                    "text": "开仓放粮",
                    "effects": {
                        "resources": {"supply": -20, "prestige": 15, "stability": 10},
                    },
                },
                {
                    "text": "祈雨祭祀",
                    "effects": {
                        "resources": {"gold": -30, "prestige": 5},
                    },
                },
                {
                    "text": "听天由命",
                    "effects": {
                        "resources": {"prestige": -10, "stability": -15},
                    },
                },
            ],
        },
        {
            "id": "event_rebellion",
            "title": "民变初起",
            "description": "地方官员贪腐，激起民愤，已有聚众闹事者。",
            "event_type": "crisis",
            "icon": "⚔️",
            "options": [
                {
                    "text": "派兵镇压",
                    "effects": {
                        "resources": {"gold": -80, "supply": -15, "stability": -10},
                    },
                },
                {
                    "text": "派人安抚",
                    "effects": {
                        "resources": {"gold": -40, "prestige": 5, "stability": 5},
                    },
                },
                {
                    "text": "严惩贪官",
                    "effects": {
                        "resources": {"prestige": 20, "stability": 15},
                    },
                },
            ],
        },
        {
            "id": "event_tribute",
            "title": "外邦进贡",
            "description": "西域使者携珍奇异宝前来朝贡。",
            "event_type": "opportunity",
            "icon": "🎁",
            "options": [
                {
                    "text": "厚礼回赠",
                    "effects": {
                        "resources": {"gold": -50, "prestige": 20, "tech": 5},
                    },
                },
                {
                    "text": "设宴款待",
                    "effects": {
                        "resources": {"gold": -20, "prestige": 10},
                    },
                },
                {
                    "text": "收下贡品",
                    "effects": {
                        "resources": {"gold": 30, "prestige": -5},
                    },
                },
            ],
        },
        {
            "id": "event_harvest",
            "title": "丰收喜讯",
            "description": "风调雨顺，今年收成大好，百姓欢欣。",
            "event_type": "opportunity",
            "icon": "🌾",
            "options": [
                {
                    "text": "减免赋税",
                    "effects": {
                        "resources": {"gold": -30, "prestige": 15, "stability": 10},
                    },
                },
                {
                    "text": "充实国库",
                    "effects": {
                        "resources": {"gold": 80, "supply": 20},
                    },
                },
                {
                    "text": "举办庆典",
                    "effects": {
                        "resources": {"gold": -40, "prestige": 25},
                    },
                },
            ],
        },
        {
            "id": "event_plague",
            "title": "疫病蔓延",
            "description": "南方数府爆发疫病，百姓人心惶惶。",
            "event_type": "disaster",
            "icon": "🤒",
            "options": [
                {
                    "text": "派太医救治",
                    "effects": {
                        "resources": {"gold": -60, "supply": -10, "prestige": 10, "stability": 5},
                    },
                },
                {
                    "text": "封锁疫区",
                    "effects": {
                        "resources": {"stability": -15, "supply": 5},
                    },
                },
                {
                    "text": "听之任之",
                    "effects": {
                        "resources": {"prestige": -20, "stability": -25},
                    },
                },
            ],
        },
        {
            "id": "event_corruption",
            "title": "贪官落马",
            "description": "有官员贪墨被揭发，证据确凿。",
            "event_type": "crisis",
            "icon": "⚖️",
            "options": [
                {
                    "text": "依法严惩",
                    "effects": {
                        "resources": {"prestige": 15, "stability": 10},
                    },
                },
                {
                    "text": "从轻发落",
                    "effects": {
                        "resources": {"gold": 50, "prestige": -10},
                    },
                },
                {
                    "text": "暗中处置",
                    "effects": {
                        "resources": {"gold": 100, "prestige": -5, "stability": -5},
                    },
                },
            ],
        },
        {
            "id": "event_invasion",
            "title": "边关告急",
            "description": "北方游牧民族犯境，边关守将请求支援。",
            "event_type": "crisis",
            "icon": "🏰",
            "options": [
                {
                    "text": "御驾亲征",
                    "effects": {
                        "resources": {"gold": -100, "supply": -30, "prestige": 30},
                    },
                },
                {
                    "text": "派将支援",
                    "effects": {
                        "resources": {"gold": -60, "supply": -20, "prestige": 10},
                    },
                },
                {
                    "text": "坚守待援",
                    "effects": {
                        "resources": {"prestige": -10, "stability": -10},
                    },
                },
            ],
        },
        {
            "id": "event_discovery",
            "title": "矿藏发现",
            "description": "勘探队在西部发现新矿脉，储量可观。",
            "event_type": "opportunity",
            "icon": "⛏️",
            "options": [
                {
                    "text": "立即开采",
                    "effects": {
                        "resources": {"gold": -80, "tech": 10},
                    },
                },
                {
                    "text": "招标开发",
                    "effects": {
                        "resources": {"gold": 50, "prestige": 5},
                    },
                },
                {
                    "text": "暂不开发",
                    "effects": {
                        "resources": {"tech": 3},
                    },
                },
            ],
        },
        {
            "id": "event_festival",
            "title": "佳节将至",
            "description": "传统佳节临近，百姓期待朝廷恩典。",
            "event_type": "opportunity",
            "icon": "🎊",
            "options": [
                {
                    "text": "大赦天下",
                    "effects": {
                        "resources": {"prestige": 20, "stability": 15},
                    },
                },
                {
                    "text": "赐宴百官",
                    "effects": {
                        "resources": {"gold": -30, "prestige": 10},
                    },
                },
                {
                    "text": "照常行事",
                    "effects": {
                        "resources": {"prestige": -5},
                    },
                },
            ],
        },
    ]

    def __init__(self, db: Session):
        self.db = db

    def check_random_event(self, game_state: GameState) -> Optional[GameEvent]:
        base_probability = 0.15

        stability_modifier = (50 - game_state.stability) / 200
        prestige_modifier = (50 - game_state.prestige) / 300

        event_probability = base_probability + stability_modifier + prestige_modifier
        event_probability = max(0.05, min(0.4, event_probability))

        if random.random() > event_probability:
            return None

        suitable_events = self._filter_events_by_conditions(game_state)

        if not suitable_events:
            return None

        event_template = random.choice(suitable_events)

        event = GameEvent(
            id=f"{event_template['id']}_{game_state.day}",
            title=event_template["title"],
            description=event_template["description"],
            event_type=event_template["event_type"],
            options=event_template["options"],
            icon=event_template.get("icon"),
            game_state_id=game_state.id,
        )

        return event

    def _filter_events_by_conditions(self, game_state: GameState) -> list[dict]:
        suitable_events = []

        for event_template in self.RANDOM_EVENT_TEMPLATES:
            event_type = event_template["event_type"]

            if event_type == "disaster":
                if game_state.stability < 60 or game_state.supply < 40:
                    suitable_events.append(event_template)
                elif random.random() < 0.3:
                    suitable_events.append(event_template)

            elif event_type == "crisis":
                if game_state.stability < 50 or game_state.prestige < 30:
                    suitable_events.append(event_template)
                elif random.random() < 0.2:
                    suitable_events.append(event_template)

            elif event_type == "opportunity":
                if game_state.prestige > 40 or game_state.stability > 60:
                    suitable_events.append(event_template)
                elif random.random() < 0.3:
                    suitable_events.append(event_template)

            else:
                suitable_events.append(event_template)

        return suitable_events if suitable_events else self.RANDOM_EVENT_TEMPLATES[:3]

    def apply_event_effects(
        self,
        event: GameEvent,
        option_index: int,
        game_state: Optional[GameState] = None
    ) -> dict:
        if not event.options or option_index >= len(event.options):
            raise ValueError("无效的选项索引")

        selected_option = event.options[option_index]
        effects = selected_option.get("effects", {})

        result = {
            "success": True,
            "option_text": selected_option.get("text", ""),
            "effects_applied": {},
            "resource_changes": {},
            "official_changes": {},
        }

        if game_state:
            resource_changes = self._apply_resource_effects(game_state, effects)
            official_changes = self._apply_official_effects(game_state.id, effects)

            self.db.commit()
            self.db.refresh(game_state)

            result["resource_changes"] = resource_changes
            result["official_changes"] = official_changes
            result["effects_applied"] = effects

        return result

    def _apply_resource_effects(self, game_state: GameState, effects: dict) -> dict:
        resource_changes = effects.get("resources", {})
        applied_changes = {}

        for resource, change in resource_changes.items():
            if resource == "gold":
                old_value = game_state.gold
                game_state.gold = max(0, game_state.gold + change)
                applied_changes["gold"] = {"old": old_value, "new": game_state.gold, "change": change}
            elif resource == "decree":
                old_value = game_state.decree
                game_state.decree = max(0, min(game_state.max_decree, game_state.decree + change))
                applied_changes["decree"] = {"old": old_value, "new": game_state.decree, "change": change}
            elif resource == "prestige":
                old_value = game_state.prestige
                game_state.prestige = max(0, min(100, game_state.prestige + change))
                applied_changes["prestige"] = {"old": old_value, "new": game_state.prestige, "change": change}
            elif resource == "tech":
                old_value = game_state.tech
                game_state.tech = max(0, game_state.tech + change)
                applied_changes["tech"] = {"old": old_value, "new": game_state.tech, "change": change}
            elif resource == "supply":
                old_value = game_state.supply
                game_state.supply = max(0, min(100, game_state.supply + change))
                applied_changes["supply"] = {"old": old_value, "new": game_state.supply, "change": change}
            elif resource == "stability":
                old_value = game_state.stability
                game_state.stability = max(0, min(100, game_state.stability + change))
                applied_changes["stability"] = {"old": old_value, "new": game_state.stability, "change": change}

        return applied_changes

    def _apply_official_effects(self, game_state_id: int, effects: dict) -> dict:
        official_changes = effects.get("officials", {})
        applied_changes = {}

        for official_id, changes in official_changes.items():
            official = self.db.query(Official).filter(
                Official.id == official_id,
                Official.game_state_id == game_state_id
            ).first()

            if official:
                for attr, change in changes.items():
                    if hasattr(official, attr):
                        old_value = getattr(official, attr)
                        new_value = max(0, min(100, old_value + change))
                        setattr(official, attr, new_value)

                        if official_id not in applied_changes:
                            applied_changes[official_id] = {}
                        applied_changes[official_id][attr] = {"old": old_value, "new": new_value, "change": change}

        return applied_changes

    def check_event_triggers(
        self,
        events: list[GameEvent],
        game_state_id: Optional[int] = None
    ) -> list[GameEvent]:
        active_events = []

        game_state = None
        if game_state_id:
            game_state = self.db.query(GameState).filter(GameState.id == game_state_id).first()

        for event in events:
            if self._should_event_be_active(event, game_state):
                active_events.append(event)

        return active_events

    def _should_event_be_active(self, event: GameEvent, game_state: Optional[GameState]) -> bool:
        if not game_state:
            return True

        trigger_conditions = getattr(event, "trigger_conditions", None)
        if not trigger_conditions:
            return True

        if isinstance(trigger_conditions, dict):
            for condition, value in trigger_conditions.items():
                if condition == "min_gold" and game_state.gold < value:
                    return False
                elif condition == "min_prestige" and game_state.prestige < value:
                    return False
                elif condition == "min_stability" and game_state.stability < value:
                    return False
                elif condition == "min_day" and game_state.day < value:
                    return False
                elif condition == "chapter" and game_state.chapter != value:
                    return False

        return True

    def get_event_by_type(self, event_type: str) -> list[dict]:
        return [
            event for event in self.RANDOM_EVENT_TEMPLATES
            if event["event_type"] == event_type
        ]

    def calculate_event_probability(self, game_state: GameState) -> dict:
        base_probability = 0.15
        stability_modifier = (50 - game_state.stability) / 200
        prestige_modifier = (50 - game_state.prestige) / 300

        disaster_probability = base_probability + max(0, stability_modifier) + max(0, prestige_modifier)
        crisis_probability = base_probability + max(0, stability_modifier * 0.8)
        opportunity_probability = base_probability + max(0, -stability_modifier * 0.5)

        return {
            "total": min(0.4, disaster_probability + crisis_probability + opportunity_probability),
            "disaster": min(0.2, disaster_probability),
            "crisis": min(0.15, crisis_probability),
            "opportunity": min(0.2, opportunity_probability),
        }
