const FEELING_WORDS = [
  'feeling', 'feel', 'felt', 'mood', 'emotion', 'emotional', 'calm', 'calmness', 'quiet', 'quietness',
  'peace', 'peaceful', 'tranquil', 'tranquility', 'stable', 'stability', 'steady', 'steadiness',
  'restless', 'restlessness', 'unrest', 'anxious', 'anxiety', 'nervous', 'worry', 'worried', 'stress',
  'stressed', 'pressure', 'tension', 'tense', 'tired', 'tiredness', 'fatigue', 'exhaustion', 'exhausted',
  'weary', 'rest', 'resting', 'rested', 'relax', 'relaxed', 'relaxing', 'relaxation', 'energy',
  'motivation', 'effort', 'strength', 'weak', 'weakness', 'comfort', 'comfortable', 'discomfort', 'ease',
  'sad', 'sadness', 'happy', 'happiness', 'joy', 'glad', 'content', 'anger', 'angry', 'irritation',
  'frustration', 'frustrated', 'fear', 'afraid', 'scared', 'guilt', 'guilty', 'relief', 'relieved',
  'grief', 'mourning', 'doubt', 'uncertainty', 'uncertain', 'unsure', 'confusion', 'confused',
  'overwhelmed', 'overwhelm', 'lonely', 'loneliness', 'alone', 'solitude', 'silence', 'crying', 'cry',
  'tears', 'laughter', 'laughing', 'difficulty', 'difficult', 'hard', 'struggle', 'struggling', 'heavy',
  'heaviness', 'light', 'low', 'down', 'upset', 'okay', 'fine', 'well', 'wellbeing', 'being', 'mixed',
  'numb', 'inquietud', 'inquietação', 'cansancio', 'cansaço', 'tristeza', 'calma', 'tranquilidad',
  'tranquilidade', 'ansiedad', 'ansiedade',
] as const

const TIME_WORDS = [
  'day', 'today', 'tonight', 'tomorrow', 'yesterday', 'morning', 'afternoon', 'evening', 'night', 'week',
  'weekend', 'month', 'year', 'time', 'moment', 'hour', 'while', 'early', 'late', 'start', 'starting',
  'begin', 'beginning', 'end', 'ending', 'first', 'last', 'next', 'past', 'pace', 'rhythm', 'rush',
  'rushing', 'hurry', 'hurried', 'slow', 'slower', 'slowly', 'quick', 'quickly', 'fast', 'schedule',
  'again', 'repetition', 'día', 'dia', 'hoy', 'hoje', 'mañana', 'noche', 'noite', 'tarde', 'semana',
  'tiempo', 'tempo', 'momento',
] as const

const ROUTINE_WORDS = [
  'task', 'chore', 'errand', 'routine', 'daily', 'usual', 'normal', 'ordinary', 'habit', 'plan',
  'planning', 'organizing', 'organising', 'organization', 'decision', 'deciding', 'choice', 'attention',
  'detail', 'focus', 'focusing', 'concentration', 'concentrating', 'distraction', 'change', 'changing',
  'switching', 'trying', 'attempt', 'doing', 'making', 'going', 'getting', 'taking', 'giving', 'keeping',
  'knowing', 'wanting', 'waiting', 'needing', 'thinking', 'finishing', 'completion', 'progress',
  'movement', 'move', 'moving', 'activity', 'physical', 'walk', 'walking', 'sleep', 'sleeping', 'slept',
  'nap', 'wake', 'waking', 'woke', 'bed', 'meal', 'lunch', 'dinner', 'breakfast', 'food', 'eating', 'eat',
  'cooking', 'cook', 'cake', 'coffee', 'tea', 'snack', 'shower', 'cleaning', 'laundry', 'email', 'hacer',
  'fazer', 'algo', 'nada', 'cosa', 'coisa', 'decidir', 'empezar', 'começar', 'querer', 'distinto',
  'diferente',
] as const

const LIFE_AREA_WORDS = [
  'work', 'job', 'office', 'career', 'workplace', 'shift', 'family', 'home', 'house', 'household',
  'relationship', 'money', 'finance', 'financial', 'health', 'body', 'school', 'study', 'trabajo',
  'trabalho', 'casa', 'familia', 'família',
] as const

const ROLE_WORDS = [
  'mum', 'mom', 'mother', 'dad', 'father', 'parent', 'sister', 'brother', 'sibling', 'son', 'daughter',
  'child', 'kid', 'baby', 'partner', 'husband', 'wife', 'boyfriend', 'girlfriend', 'friend', 'colleague',
  'coworker', 'boss', 'manager', 'team', 'people', 'person', 'someone', 'everyone', 'everybody', 'anyone',
  'nobody', 'myself', 'self', 'grandmother', 'grandfather', 'grandma', 'grandpa', 'madre', 'padre',
  'hermana', 'hermano', 'mãe', 'pai', 'irmã', 'irmão', 'pareja',
] as const

const EXCHANGE_WORDS = [
  'call', 'calling', 'phone', 'message', 'text', 'conversation', 'talk', 'talking', 'chat', 'chatting',
  'argument', 'discussion', 'news', 'reaction', 'response', 'reply', 'answer', 'question', 'asking', 'telling',
  'speaking', 'saying', 'help',
] as const

const OCCASION_AND_PLACE_WORDS = [
  'birthday', 'celebration', 'party', 'event', 'holiday', 'anniversary', 'gathering', 'visit', 'car',
  'bus', 'train', 'metro', 'subway', 'tube', 'commute', 'drive', 'driving', 'ride', 'trip', 'travel',
  'journey', 'street', 'outside', 'inside', 'room', 'kitchen', 'hallway', 'stairs', 'bedroom',
] as const

const QUALITY_WORDS = [
  'big', 'small', 'little', 'new', 'old', 'long', 'short', 'good', 'bad', 'great', 'nice', 'different',
  'same', 'other', 'usual', 'multiple', 'many', 'several', 'few', 'much', 'more', 'less', 'whole',
  'enough', 'lack', 'high', 'higher', 'limited', 'personal', 'urgent', 'important', 'best', 'better',
  'worse', 'real', 'simple', 'entire', 'own', 'kind',
] as const

const FILLER_WORDS = [
  'about', 'after', 'all', 'also', 'any', 'around', 'back', 'before', 'both', 'could', 'did', 'does',
  'done', 'during', 'each', 'even', 'ever', 'every', 'get', 'got', 'had', 'has', 'have', 'how', 'into',
  'just', 'like', 'most', 'need', 'needed', 'nothing', 'anything', 'everything', 'something', 'thing',
  'lot', 'off', 'only', 'our', 'out', 'over', 'quite', 'really', 'should', 'some', 'still', 'such',
  'them', 'they', 'through', 'till', 'too', 'under', 'until', 'very', 'way', 'what', 'when', 'where',
  'whether', 'which', 'who', 'why', 'will', 'without', 'would', 'yet', 'sure', 'point', 'sort',
  'resolve', 'able', 'unable', 'sin', 'sobre', 'pra', 'ainda', 'otra', 'otro', 'outra', 'outro', 'mais',
  'menos', 'muy', 'muito', 'como', 'cuando', 'quando', 'donde', 'onde', 'cual', 'qual', 'todo', 'toda',
  'tudo',
] as const

export const GENERIC_KEY_WORDS: readonly string[] = [
  ...FEELING_WORDS,
  ...TIME_WORDS,
  ...ROUTINE_WORDS,
  ...LIFE_AREA_WORDS,
  ...ROLE_WORDS,
  ...EXCHANGE_WORDS,
  ...OCCASION_AND_PLACE_WORDS,
  ...QUALITY_WORDS,
  ...FILLER_WORDS,
]
