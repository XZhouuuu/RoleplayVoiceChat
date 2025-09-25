import React from 'react';
import { Persona, PERSONAS } from '../types';

interface PersonaSelectorProps {
  selectedPersona: Persona;
  onPersonaChange: (persona: Persona) => void;
  disabled?: boolean;
}

export const PersonaSelector: React.FC<PersonaSelectorProps> = ({
  selectedPersona,
  onPersonaChange,
  disabled = false
}) => {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-gray-700">选择AI角色</h3>
      <div className="grid grid-cols-1 gap-2">
        {PERSONAS.map((persona) => (
          <button
            key={persona.key}
            onClick={() => onPersonaChange(persona)}
            disabled={disabled}
            className={`
              p-3 rounded-lg border-2 transition-all duration-200 text-left
              ${selectedPersona.key === persona.key
                ? 'border-primary-500 bg-primary-50'
                : 'border-gray-200 bg-white hover:border-gray-300'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            `}
          >
            <div className="flex items-center space-x-3">
              <div className={`w-10 h-10 bg-gradient-to-r ${persona.color} rounded-full flex items-center justify-center text-white text-lg`}>
                {persona.avatar}
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-gray-900">{persona.name}</h4>
                <p className="text-xs text-gray-500 mt-1">{persona.description}</p>
              </div>
              {selectedPersona.key === persona.key && (
                <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};