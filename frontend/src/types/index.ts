export interface Persona {
  key: 'harry_potter' | 'socrates' | 'sherlock_holmes';
  name: string;
  description: string;
  avatar: string;
  color: string;
}

export interface Skill {
  id: 'socratic' | 'quote_explainer' | 'storyteller' | 'riddle_master';
  name: string;
  description: string;
  icon: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  audioBlob?: Blob;
}

export interface ChatState {
  messages: Message[];
  currentPersona: Persona;
  currentSkill: Skill;
  isLoading: boolean;
  error: string | null;
}

export const PERSONAS: Persona[] = [
  {
    key: 'harry_potter',
    name: '哈利·波特',
    description: '勇敢善良的年轻巫师，会用友好的英式英语与你对话',
    avatar: '🧙‍♂️',
    color: 'from-red-500 to-yellow-500'
  },
  {
    key: 'socrates',
    name: '苏格拉底',
    description: '古希腊哲学家，善于通过提问引导思考',
    avatar: '🏛️',
    color: 'from-blue-500 to-purple-500'
  },
  {
    key: 'sherlock_holmes',
    name: '夏洛克·福尔摩斯',
    description: '著名侦探，擅长观察细节和逻辑推理',
    avatar: '🔍',
    color: 'from-gray-600 to-gray-800'
  }
];

export const SKILLS: Skill[] = [
  {
    id: 'socratic',
    name: '苏格拉底式教学',
    description: '通过提问引导思考，不直接给出答案',
    icon: '❓'
  },
  {
    id: 'quote_explainer',
    name: '名言解释',
    description: '分享相关名言并解释其含义',
    icon: '💬'
  },
  {
    id: 'storyteller',
    name: '故事讲述',
    description: '创作有趣的故事情节',
    icon: '📚'
  },
  {
    id: 'riddle_master',
    name: '谜题大师',
    description: '提供谜题和智力挑战',
    icon: '🧩'
  }
];