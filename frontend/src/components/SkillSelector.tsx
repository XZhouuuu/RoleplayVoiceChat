import React from 'react';
import { Skill, SKILLS } from '../types';

interface SkillSelectorProps {
  selectedSkill: Skill;
  onSkillChange: (skill: Skill) => void;
  disabled?: boolean;
}

export const SkillSelector: React.FC<SkillSelectorProps> = ({
  selectedSkill,
  onSkillChange,
  disabled = false
}) => {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-gray-700">选择对话技能</h3>
      <div className="grid grid-cols-2 gap-2">
        {SKILLS.map((skill) => (
          <button
            key={skill.id}
            onClick={() => onSkillChange(skill)}
            disabled={disabled}
            className={`
              p-3 rounded-lg border-2 transition-all duration-200 text-left
              ${selectedSkill.id === skill.id
                ? 'border-primary-500 bg-primary-50'
                : 'border-gray-200 bg-white hover:border-gray-300'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            `}
          >
            <div className="text-center">
              <div className="text-2xl mb-2">{skill.icon}</div>
              <h4 className="font-medium text-gray-900 text-sm">{skill.name}</h4>
              <p className="text-xs text-gray-500 mt-1">{skill.description}</p>
              {selectedSkill.id === skill.id && (
                <div className="w-2 h-2 bg-primary-500 rounded-full mx-auto mt-2"></div>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};