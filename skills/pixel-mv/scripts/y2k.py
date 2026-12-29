"""City pop staging. Each scene draws its own space, independent of the pose sheets."""
SIZES = {
    "disc": "特写", "groove": "特写", "phones": "中景", "message": "特写",
    "photobooth": "近景", "babe": "全景", "sunset": "远景", "crossing": "远景",
    "board": "全景", "soda": "中景", "window": "近景", "city": "远景",
    "cans": "特写", "pass": "中景", "listen": "近景", "cable": "特写",
    "arcade": "全景", "stereo": "全景", "pose": "中景", "snap": "近景",
    "print": "特写", "embrace": "近景", "skyline": "远景", "rewind": "特写",
}
THEMES = [
    (r"一起听|一人一半|分享|递给|送你|share", "pass listen cable"),
    (r"耳机|耳塞|headphones?|earbuds?", "cans pass listen phones"),
    (r"唱片|专辑|黑胶|\bcd\b|record|vinyl", "groove phones cans"),
    (r"节奏|心跳|游戏|闯关|心动|beat|game|dance", "arcade stereo cable"),
    (r"听歌|请你听|听见|听到|声音|旋律|音乐|music|listen|sound", "stereo listen phones cans"),
    (r"消息|手机|来电|短信|电话|想你|想念|思念|miss|phone|text", "message phones"),
    (r"城市|这座城|街景|灯火|city|town", "city sunset board"),
    (r"列车|日落|黄昏|晚霞|夕阳|落日|sunset|(?<![a-z])train(?![a-z])", "sunset city skyline"),
    (r"天台|夜空|星光|月亮|烟花|星星|星空|night|moon|sky", "skyline embrace"),
    (r"滑板|穿过|街头|飞驰|出发|奔跑|skate|street", "board crossing"),
    (r"再见你|见你|再见面", "photobooth soda message"),
    (r"相遇|遇见|碰面|遇到|见面|缘分|meet", "crossing window soda"),
    (r"谢谢|感谢|感激|庆幸|thank", "pose print snap"),
    (r"橱窗|玻璃|倒影|窗外|对视|window", "window soda message"),
    (r"咖啡|汽水|奶茶|饮料|夏天|soda|coffee", "soda board photobooth"),
    (r"相片|相纸|照片|回忆|记忆|从前|memory|photos?", "print pose photobooth"),
    (r"拍照|拍贴|合照|合影|自拍|selfie", "pose photobooth print"),
    (r"怀抱|拥抱|抱紧|抱住|肩膀|依靠|hug", "snap embrace"),
    (r"女孩|女生|姑娘|挥手|招手|微笑|girl", "photobooth soda listen"),
    (r"男孩|男生|少年|boy", "board phones"),
    (r"宝贝|亲爱|喜欢|脸红|害羞|bab[ey]|darling", "babe photobooth pose"),
    (r"爱意|表白|表达|心形|爱心|红线|heart", "cable pass snap"),
    (r"相爱|爱你|爱着|永远|约定|决定|陪伴|love|decision|forever", "embrace snap skyline pose"),
]
# Avoid inventing romance for lines with no concrete match.
INTERLUDES = ["phones", "sunset", "groove", "cans", "listen", "board"]
HERO = {"city", "babe", "stereo", "embrace", "skyline", "pose", "snap"}
WORDS = {"babe", "city", "stereo"}
