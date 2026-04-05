import math
import random
from typing import Optional

from sqlalchemy.orm import Session

from app.models.game_state import GameState
from app.models.official import Official
from app.models.event import Building


class GameService:
    RESOURCE_LIMITS = {
        "gold": {"min": 0, "max": 99999},
        "decree": {"min": 0, "max": 10},
        "prestige": {"min": 0, "max": 100},
        "tech": {"min": 0, "max": 9999},
        "supply": {"min": 0, "max": 100},
        "stability": {"min": 0, "max": 100},
    }

    CHAPTER_UNLOCK_THRESHOLDS = [3, 6]

    OFFICIAL_TEMPLATES = [
        {
            "id": "zhongshu_xuanmo",
            "name": "玄墨",
            "title": "中书令",
            "role": "zhongshu",
            "dept": "中书省",
            "rarity": 5,
            "planning": 95,
            "review": 72,
            "execution": 58,
            "risk_control": 82,
            "engineering": 76,
            "diplomacy": 70,
            "strictness": 82,
            "risk": 30,
            "loyalty": 82,
            "creativity": 76,
            "discipline": 72,
            "efficiency": 58,
            "emperor_relation": 80,
            "personality": "大局观最强，先谋后动",
            "description": "中书省主官，擅长战略规划与任务拆解，谋略值最高。",
            "dialogue": ["陛下，此事需从长计议。", "臣已拟定三套方案，请陛下定夺。"],
            "faction": "planning",
            "avatar": "🦞",
            "color": "#2c3e50",
        },
        {
            "id": "zhongshu_mozhao",
            "name": "墨诏",
            "title": "中书侍郎",
            "role": "zhongshu",
            "dept": "中书省",
            "rarity": 4,
            "planning": 88,
            "review": 68,
            "execution": 62,
            "risk_control": 83,
            "engineering": 70,
            "diplomacy": 74,
            "strictness": 83,
            "risk": 35,
            "loyalty": 83,
            "creativity": 70,
            "discipline": 68,
            "efficiency": 62,
            "emperor_relation": 78,
            "personality": "擅长把战略压成可执行文本",
            "description": "中书省副官，负责将战略转化为具体方案。",
            "dialogue": ["方案已细化，请侍中过目。", "此计可行，但需注意风险。"],
            "faction": "planning",
            "avatar": "🦐",
            "color": "#34495e",
        },
        {
            "id": "menxia_shuangqian",
            "name": "霜钳",
            "title": "侍中",
            "role": "menxia",
            "dept": "门下省",
            "rarity": 5,
            "planning": 82,
            "review": 96,
            "execution": 50,
            "risk_control": 88,
            "engineering": 42,
            "diplomacy": 54,
            "strictness": 96,
            "risk": 20,
            "loyalty": 88,
            "creativity": 42,
            "discipline": 96,
            "efficiency": 50,
            "emperor_relation": 75,
            "personality": "宁慢勿错，封驳到底",
            "description": "门下省主官，严苛值最高，任何方案都要经过他的严格审核。",
            "dialogue": ["此方案有三处漏洞，需重新拟定。", "臣以为此议不妥，请陛下三思。"],
            "faction": "review",
            "avatar": "�",
            "color": "#8e44ad",
        },
        {
            "id": "menxia_xuanjian",
            "name": "玄鉴",
            "title": "门下侍郎",
            "role": "menxia",
            "dept": "门下省",
            "rarity": 4,
            "planning": 80,
            "review": 88,
            "execution": 56,
            "risk_control": 84,
            "engineering": 48,
            "diplomacy": 62,
            "strictness": 88,
            "risk": 25,
            "loyalty": 84,
            "creativity": 48,
            "discipline": 88,
            "efficiency": 56,
            "emperor_relation": 72,
            "personality": "细节审议者，最会问'然后呢'",
            "description": "门下省副官，擅长发现方案中的逻辑漏洞。",
            "dialogue": ["此计虽妙，但若...如何应对？", "臣有一疑，不知当问不当问。"],
            "faction": "review",
            "avatar": "�",
            "color": "#9b59b6",
        },
        {
            "id": "shangshu_chichao",
            "name": "赤潮",
            "title": "尚书左仆射",
            "role": "shangshu",
            "dept": "尚书省",
            "rarity": 5,
            "planning": 78,
            "review": 66,
            "execution": 96,
            "risk_control": 84,
            "engineering": 58,
            "diplomacy": 68,
            "strictness": 84,
            "risk": 50,
            "loyalty": 84,
            "creativity": 58,
            "discipline": 96,
            "efficiency": 96,
            "emperor_relation": 82,
            "personality": "执行中枢，一切向推进负责",
            "description": "尚书省主官，执行值最高，负责调度六部完成任务。",
            "dialogue": ["臣即刻调度各部执行！", "此事必成，请陛下放心。"],
            "faction": "execution",
            "avatar": "�",
            "color": "#c0392b",
        },
        {
            "id": "shangshu_chigang",
            "name": "持纲",
            "title": "尚书左丞",
            "role": "shangshu",
            "dept": "尚书省",
            "rarity": 4,
            "planning": 72,
            "review": 78,
            "execution": 86,
            "risk_control": 87,
            "engineering": 42,
            "diplomacy": 50,
            "strictness": 87,
            "risk": 40,
            "loyalty": 87,
            "creativity": 42,
            "discipline": 86,
            "efficiency": 86,
            "emperor_relation": 78,
            "personality": "最擅长把杂乱政务理顺",
            "description": "尚书省副官，总务枢纽，协调各部协作。",
            "dialogue": ["各部已协调完毕，可即刻行动。", "臣已安排妥当。"],
            "faction": "execution",
            "avatar": "�",
            "color": "#e74c3c",
        },
        {
            "id": "libu_hengzhang",
            "name": "衡章",
            "title": "吏部尚书",
            "role": "libu",
            "dept": "吏部",
            "rarity": 4,
            "planning": 84,
            "review": 80,
            "execution": 70,
            "risk_control": 86,
            "engineering": 48,
            "diplomacy": 72,
            "strictness": 86,
            "risk": 30,
            "loyalty": 86,
            "creativity": 48,
            "discipline": 80,
            "efficiency": 70,
            "emperor_relation": 80,
            "personality": "用人讲秩序、资历与平衡",
            "description": "吏部主官，负责官员招募与任命。",
            "dialogue": ["此人可用，但需历练。", "选贤任能，乃国之根本。"],
            "faction": "governance",
            "avatar": "�",
            "color": "#27ae60",
        },
        {
            "id": "libu_shichao",
            "name": "识潮",
            "title": "吏部侍郎",
            "role": "libu",
            "dept": "吏部",
            "rarity": 3,
            "planning": 78,
            "review": 72,
            "execution": 68,
            "risk_control": 80,
            "engineering": 52,
            "diplomacy": 76,
            "strictness": 80,
            "risk": 35,
            "loyalty": 80,
            "creativity": 52,
            "discipline": 72,
            "efficiency": 68,
            "emperor_relation": 75,
            "personality": "更重潜力和适配度",
            "description": "吏部副官，善于发掘人才潜力。",
            "dialogue": ["此人有潜力，可堪大用。", "臣观其才，可任此职。"],
            "faction": "governance",
            "avatar": "🦐",
            "color": "#2ecc71",
        },
        {
            "id": "hubu_jinsuanpan",
            "name": "金算盘",
            "title": "户部尚书",
            "role": "hubu",
            "dept": "户部",
            "rarity": 4,
            "planning": 88,
            "review": 74,
            "execution": 76,
            "risk_control": 85,
            "engineering": 40,
            "diplomacy": 66,
            "strictness": 85,
            "risk": 25,
            "loyalty": 85,
            "creativity": 40,
            "discipline": 76,
            "efficiency": 76,
            "emperor_relation": 78,
            "personality": "一切先看账平不平",
            "description": "户部主官，精通财政，精打细算。",
            "dialogue": ["国库充盈，方可行事。", "此计耗费甚巨，需从长计议。"],
            "faction": "governance",
            "avatar": "🦞",
            "color": "#f39c12",
        },
        {
            "id": "hubu_yinchou",
            "name": "银筹",
            "title": "户部侍郎",
            "role": "hubu",
            "dept": "户部",
            "rarity": 3,
            "planning": 80,
            "review": 70,
            "execution": 72,
            "risk_control": 82,
            "engineering": 38,
            "diplomacy": 60,
            "strictness": 82,
            "risk": 30,
            "loyalty": 82,
            "creativity": 38,
            "discipline": 72,
            "efficiency": 72,
            "emperor_relation": 72,
            "personality": "精于测算，极度反浪费",
            "description": "户部副官，负责财政核算。",
            "dialogue": ["此笔开支可省。", "臣已核算完毕，略有结余。"],
            "faction": "governance",
            "avatar": "�",
            "color": "#f1c40f",
        },
        {
            "id": "libu_danzhao",
            "name": "丹诏",
            "title": "礼部尚书",
            "role": "libu",
            "dept": "礼部",
            "rarity": 4,
            "planning": 70,
            "review": 58,
            "execution": 68,
            "risk_control": 80,
            "engineering": 72,
            "diplomacy": 94,
            "strictness": 80,
            "risk": 40,
            "loyalty": 80,
            "creativity": 72,
            "discipline": 68,
            "efficiency": 68,
            "emperor_relation": 85,
            "personality": "最会把王朝说得体面",
            "description": "礼部主官，负责外交与对外形象。",
            "dialogue": ["此事可体面解决。", "臣已拟定外交辞令。"],
            "faction": "governance",
            "avatar": "�",
            "color": "#e74c3c",
        },
        {
            "id": "libu_yujian",
            "name": "玉简",
            "title": "礼部侍郎",
            "role": "libu",
            "dept": "礼部",
            "rarity": 3,
            "planning": 68,
            "review": 54,
            "execution": 64,
            "risk_control": 79,
            "engineering": 78,
            "diplomacy": 90,
            "strictness": 79,
            "risk": 45,
            "loyalty": 79,
            "creativity": 78,
            "discipline": 64,
            "efficiency": 64,
            "emperor_relation": 82,
            "personality": "文雅润色者，擅长包装成果",
            "description": "礼部副官，负责奏折撰写与成果包装。",
            "dialogue": ["此奏折需润色一二。", "臣已将成果包装妥当。"],
            "faction": "governance",
            "avatar": "�",
            "color": "#e67e22",
        },
        {
            "id": "bingbu_liejia",
            "name": "裂甲",
            "title": "兵部尚书",
            "role": "bingbu",
            "dept": "兵部",
            "rarity": 4,
            "planning": 64,
            "review": 62,
            "execution": 92,
            "risk_control": 83,
            "engineering": 50,
            "diplomacy": 45,
            "strictness": 83,
            "risk": 60,
            "loyalty": 83,
            "creativity": 50,
            "discipline": 92,
            "efficiency": 92,
            "emperor_relation": 75,
            "personality": "危机中最值得丢出去顶住的人",
            "description": "兵部主官，负责军事行动与危机应对。",
            "dialogue": ["末将愿往！", "此危机可解，但需速决。"],
            "faction": "execution",
            "avatar": "�",
            "color": "#c0392b",
        },
        {
            "id": "bingbu_zhenke",
            "name": "震壳",
            "title": "兵部侍郎",
            "role": "bingbu",
            "dept": "兵部",
            "rarity": 3,
            "planning": 58,
            "review": 52,
            "execution": 88,
            "risk_control": 81,
            "engineering": 46,
            "diplomacy": 40,
            "strictness": 81,
            "risk": 55,
            "loyalty": 81,
            "creativity": 46,
            "discipline": 88,
            "efficiency": 88,
            "emperor_relation": 70,
            "personality": "快速突击型执行官",
            "description": "兵部副官，擅长快速行动。",
            "dialogue": ["兵贵神速！", "末将即刻出发。"],
            "faction": "execution",
            "avatar": "🦐",
            "color": "#e74c3c",
        },
        {
            "id": "xingbu_lengren",
            "name": "冷刃",
            "title": "刑部尚书",
            "role": "xingbu",
            "dept": "刑部",
            "rarity": 4,
            "planning": 76,
            "review": 94,
            "execution": 78,
            "risk_control": 90,
            "engineering": 34,
            "diplomacy": 38,
            "strictness": 94,
            "risk": 20,
            "loyalty": 90,
            "creativity": 34,
            "discipline": 78,
            "efficiency": 78,
            "emperor_relation": 68,
            "personality": "法度高于人情",
            "description": "刑部主官，负责纪律与惩戒。",
            "dialogue": ["法度森严，不可徇私。", "此案已查清，依律当罚。"],
            "faction": "review",
            "avatar": "🦞",
            "color": "#7f8c8d",
        },
        {
            "id": "xingbu_tielv",
            "name": "铁律",
            "title": "刑部侍郎",
            "role": "xingbu",
            "dept": "刑部",
            "rarity": 3,
            "planning": 70,
            "review": 90,
            "execution": 74,
            "risk_control": 88,
            "engineering": 28,
            "diplomacy": 30,
            "strictness": 90,
            "risk": 25,
            "loyalty": 88,
            "creativity": 28,
            "discipline": 74,
            "efficiency": 74,
            "emperor_relation": 65,
            "personality": "负责把处罚真正落下去",
            "description": "刑部副官，负责执行惩戒。",
            "dialogue": ["依律执行。", "法不容情。"],
            "faction": "review",
            "avatar": "�",
            "color": "#95a5a6",
        },
        {
            "id": "gongbu_qingji",
            "name": "青机",
            "title": "工部尚书",
            "role": "gongbu",
            "dept": "工部",
            "rarity": 4,
            "planning": 82,
            "review": 46,
            "execution": 74,
            "risk_control": 72,
            "engineering": 96,
            "diplomacy": 44,
            "strictness": 72,
            "risk": 55,
            "loyalty": 72,
            "creativity": 96,
            "discipline": 74,
            "efficiency": 74,
            "emperor_relation": 70,
            "personality": "最能发明，也最容易超预算",
            "description": "工部主官，负责建设与研发。",
            "dialogue": ["臣有一新法，可事半功倍。", "此物可成，但需增加预算。"],
            "faction": "governance",
            "avatar": "�",
            "color": "#16a085",
        },
        {
            "id": "gongbu_qiaosun",
            "name": "巧榫",
            "title": "工部侍郎",
            "role": "gongbu",
            "dept": "工部",
            "rarity": 3,
            "planning": 72,
            "review": 44,
            "execution": 80,
            "risk_control": 76,
            "engineering": 90,
            "diplomacy": 36,
            "strictness": 76,
            "risk": 50,
            "loyalty": 76,
            "creativity": 90,
            "discipline": 80,
            "efficiency": 80,
            "emperor_relation": 68,
            "personality": "把点子做成实物的人",
            "description": "工部副官，负责工程实施。",
            "dialogue": ["此物可成。", "臣已将图纸细化。"],
            "faction": "governance",
            "avatar": "�",
            "color": "#1abc9c",
        },
        {
            "id": "sitianjian_xingheng",
            "name": "星衡",
            "title": "司天监监正",
            "role": "sitiangjian",
            "dept": "司天监",
            "rarity": 4,
            "planning": 90,
            "review": 64,
            "execution": 42,
            "risk_control": 78,
            "engineering": 68,
            "diplomacy": 52,
            "strictness": 78,
            "risk": 35,
            "loyalty": 78,
            "creativity": 68,
            "discipline": 42,
            "efficiency": 42,
            "emperor_relation": 75,
            "personality": "看趋势、看周期、看天时",
            "description": "司天监主官，负责预判趋势与预警事件。",
            "dialogue": ["臣夜观天象...", "此趋势可预见。"],
            "faction": "shadow",
            "avatar": "�",
            "color": "#3498db",
        },
        {
            "id": "jinyiwei_yechao",
            "name": "夜潮",
            "title": "锦衣卫指挥使",
            "role": "jinyiwei",
            "dept": "锦衣卫",
            "rarity": 4,
            "planning": 74,
            "review": 86,
            "execution": 84,
            "risk_control": 79,
            "engineering": 40,
            "diplomacy": 48,
            "strictness": 86,
            "risk": 40,
            "loyalty": 79,
            "creativity": 40,
            "discipline": 84,
            "efficiency": 84,
            "emperor_relation": 72,
            "personality": "隐线调查、秘报追踪、带威慑",
            "description": "锦衣卫主官，负责隐秘调查与情报收集。",
            "dialogue": ["臣已查明...", "此事有蹊跷。"],
            "faction": "shadow",
            "avatar": "�",
            "color": "#2c3e50",
        },
        {
            "id": "shiboxi_haijing",
            "name": "海镜",
            "title": "市舶司提举",
            "role": "shiboxi",
            "dept": "市舶司",
            "rarity": 4,
            "planning": 76,
            "review": 60,
            "execution": 72,
            "risk_control": 77,
            "engineering": 56,
            "diplomacy": 88,
            "strictness": 77,
            "risk": 45,
            "loyalty": 77,
            "creativity": 56,
            "discipline": 72,
            "efficiency": 72,
            "emperor_relation": 75,
            "personality": "最懂贸易、番商与外部流通",
            "description": "市舶司主官，负责对外贸易与外部资源。",
            "dialogue": ["番商已至，可议贸易。", "此物可从外域获取。"],
            "faction": "shadow",
            "avatar": "🦞",
            "color": "#1abc9c",
        },
    ]

    DEFAULT_BUILDINGS = [
        {
            "id": "building_wenyuange",
            "name": "文渊阁",
            "description": "提升任务知识储备，提高情报与知识任务成功率。",
            "effect": "情报任务成功率+10%",
            "unlock_cond": "初始解锁",
            "level": 1,
            "max_level": 5,
            "base_cost": {"gold": 500, "tech": 10},
            "icon": "📚",
            "unlocked": True,
        },
        {
            "id": "building_shumiyuan",
            "name": "枢密院",
            "description": "提升调度效率。",
            "effect": "调度效率+10%",
            "unlock_cond": "初始解锁",
            "level": 1,
            "max_level": 5,
            "base_cost": {"gold": 400, "tech": 8},
            "icon": "🏛️",
            "unlocked": True,
        },
        {
            "id": "building_jinyiwei",
            "name": "锦衣卫",
            "description": "强化风险发现，提高危机预警概率。",
            "effect": "危机预警概率+15%",
            "unlock_cond": "初始解锁",
            "level": 1,
            "max_level": 5,
            "base_cost": {"gold": 450, "tech": 12},
            "icon": "⚔️",
            "unlocked": True,
        },
        {
            "id": "building_yingzaosi",
            "name": "营造司",
            "description": "解锁新工具与自动流程。",
            "effect": "解锁自动化规则",
            "unlock_cond": "完成3件任务",
            "level": 1,
            "max_level": 5,
            "base_cost": {"gold": 600, "tech": 20},
            "icon": "🔨",
            "unlocked": False,
        },
        {
            "id": "building_shiboxi",
            "name": "市舶司",
            "description": "获得外部资源和稀有官员，提高财政来源与外交触发。",
            "effect": "外交事件触发率+10%",
            "unlock_cond": "完成3件任务",
            "level": 1,
            "max_level": 5,
            "base_cost": {"gold": 550, "tech": 15},
            "icon": "�",
            "unlocked": False,
        },
        {
            "id": "building_sitianjian",
            "name": "司天监",
            "description": "预警未来事件。",
            "effect": "事件预警+20%",
            "unlock_cond": "完成6件任务",
            "level": 1,
            "max_level": 5,
            "base_cost": {"gold": 700, "tech": 25},
            "icon": "🔭",
            "unlocked": False,
        },
        {
            "id": "building_guozijian",
            "name": "国子监",
            "description": "最高学府，培养国家人才。",
            "effect": "官员经验获取+15%",
            "unlock_cond": "完成6件任务",
            "level": 1,
            "max_level": 5,
            "base_cost": {"gold": 650, "tech": 18},
            "icon": "🎓",
            "unlocked": False,
        },
        {
            "id": "building_hubu",
            "name": "户部银库",
            "description": "国家财政储备，提升金币上限。",
            "effect": "金币上限+2000",
            "unlock_cond": "完成6件任务",
            "level": 1,
            "max_level": 5,
            "base_cost": {"gold": 800, "tech": 15},
            "icon": "�",
            "unlocked": False,
        },
    ]

    def __init__(self, db: Session):
        self.db = db

    @staticmethod
    def calculate_resource_change(current: dict, delta: dict) -> dict:
        result = {}
        for resource, change in delta.items():
            if resource not in GameService.RESOURCE_LIMITS:
                result[resource] = current.get(resource, 0) + change
                continue

            limits = GameService.RESOURCE_LIMITS[resource]
            new_value = current.get(resource, 0) + change
            new_value = max(limits["min"], min(limits["max"], new_value))
            result[resource] = new_value

        return result

    @staticmethod
    def check_chapter_unlock(completed_tasks: int) -> Optional[int]:
        for threshold in GameService.CHAPTER_UNLOCK_THRESHOLDS:
            if completed_tasks == threshold:
                return GameService.CHAPTER_UNLOCK_THRESHOLDS.index(threshold) + 2
        return None

    @staticmethod
    def calculate_exp_gain(
        base_exp: int,
        complexity: int,
        contribution: float,
        rating: str
    ) -> int:
        rating_multipliers = {
            "S": 1.5,
            "A": 1.3,
            "B": 1.1,
            "C": 1.0,
            "D": 0.8,
        }

        rating_multiplier = rating_multipliers.get(rating, 1.0)
        complexity_bonus = 1 + (complexity - 1) * 0.15
        contribution_factor = max(0.5, min(1.5, contribution))

        final_exp = int(base_exp * complexity_bonus * contribution_factor * rating_multiplier)
        return max(1, final_exp)

    @staticmethod
    def calculate_level_up(current_exp: int, current_level: int, gained_exp: int) -> dict:
        def exp_required_for_level(level: int) -> int:
            return int(50 * (level ** 1.35))

        new_exp = current_exp + gained_exp
        new_level = current_level
        levels_gained = 0

        while new_exp >= exp_required_for_level(new_level):
            exp_needed = exp_required_for_level(new_level)
            new_exp -= exp_needed
            new_level += 1
            levels_gained += 1

        return {
            "old_level": current_level,
            "new_level": new_level,
            "old_exp": current_exp,
            "new_exp": new_exp,
            "levels_gained": levels_gained,
            "exp_to_next_level": exp_required_for_level(new_level) - new_exp,
        }

    def initialize_game_state(self, user_id: int) -> GameState:
        existing_state = self.db.query(GameState).filter(
            GameState.user_id == user_id
        ).first()

        if existing_state:
            return existing_state

        game_state = GameState(
            user_id=user_id,
            gold=300,
            decree=4,
            max_decree=4,
            prestige=20,
            tech=0,
            supply=40,
            stability=70,
            day=1,
            season="春",
            hour="辰时",
            chapter=1,
            completed_task_count=0,
            game_phase="playing",
        )

        self.db.add(game_state)
        self.db.commit()
        self.db.refresh(game_state)

        return game_state

    def initialize_officials(self, game_state_id: int) -> list[Official]:
        existing_officials = self.db.query(Official).filter(
            Official.game_state_id == game_state_id
        ).count()

        if existing_officials > 0:
            return self.db.query(Official).filter(
                Official.game_state_id == game_state_id
            ).all()

        officials = []
        for template in self.OFFICIAL_TEMPLATES:
            official = Official(
                id=template["id"],
                name=template["name"],
                title=template["title"],
                role=template["role"],
                dept=template["dept"],
                rarity=template["rarity"],
                level=1,
                exp=0,
                max_exp=50,
                stamina=100,
                max_stamina=100,
                avatar=template.get("avatar", "🦞"),
                color=template.get("color", "#3498db"),
                planning=template["planning"],
                review=template["review"],
                execution=template["execution"],
                risk_control=template["risk_control"],
                engineering=template["engineering"],
                diplomacy=template["diplomacy"],
                strictness=template["strictness"],
                risk=template["risk"],
                loyalty=template["loyalty"],
                creativity=template["creativity"],
                discipline=template["discipline"],
                efficiency=template["efficiency"],
                emperor_relation=template["emperor_relation"],
                personality=template.get("personality", ""),
                description=template.get("description", ""),
                dialogue=template.get("dialogue", []),
                faction=template.get("faction", "neutral"),
                busy=False,
                game_state_id=game_state_id,
            )
            officials.append(official)
            self.db.add(official)

        self.db.commit()

        return officials

    def initialize_buildings(self, game_state_id: int) -> list[Building]:
        existing_buildings = self.db.query(Building).filter(
            Building.game_state_id == game_state_id
        ).count()

        if existing_buildings > 0:
            return self.db.query(Building).filter(
                Building.game_state_id == game_state_id
            ).all()

        buildings = []
        for template in self.DEFAULT_BUILDINGS:
            building = Building(
                id=template["id"],
                name=template["name"],
                description=template["description"],
                effect=template.get("effect"),
                unlock_cond=template.get("unlock_cond"),
                level=template["level"],
                max_level=template["max_level"],
                base_cost=template.get("base_cost"),
                icon=template.get("icon"),
                unlocked=template["unlocked"],
                game_state_id=game_state_id,
            )
            buildings.append(building)
            self.db.add(building)

        self.db.commit()

        return buildings

    def advance_time(self, game_state: GameState, hours: int = 2) -> dict:
        time_slots = [
            "子时", "丑时", "寅时", "卯时", "辰时", "巳时",
            "午时", "未时", "申时", "酉时", "戌时", "亥时",
        ]
        seasons = ["春", "夏", "秋", "冬"]

        current_hour_index = time_slots.index(game_state.hour)
        new_hour_index = (current_hour_index + hours) % 12
        days_passed = (current_hour_index + hours) // 12

        game_state.hour = time_slots[new_hour_index]

        if days_passed > 0:
            game_state.day += days_passed
            game_state.decree = min(game_state.max_decree, game_state.decree + days_passed)

            season_index = ((game_state.day - 1) // 30) % 4
            game_state.season = seasons[season_index]

        self.db.commit()
        self.db.refresh(game_state)

        return {
            "hour": game_state.hour,
            "day": game_state.day,
            "season": game_state.season,
            "decree": game_state.decree,
        }

    def check_game_over(self, game_state: GameState) -> Optional[str]:
        if game_state.stability <= 0:
            return "stability_collapse"
        if game_state.prestige <= 0:
            return "prestige_collapse"
        if game_state.supply <= 0:
            return "supply_crisis"
        return None
