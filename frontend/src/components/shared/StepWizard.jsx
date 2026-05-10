import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { cn } from '@/utils/cn';

export default function StepWizard({ steps, currentStep, onStepClick }) {
  return (
    <div className="w-full">
      {/* Desktop step indicator */}
      <div className="hidden sm:flex items-center justify-between mb-8">
        {steps.map((step, index) => (
          <div key={index} className="flex items-center flex-1 last:flex-none">
            <button
              onClick={() => onStepClick && index < currentStep && onStepClick(index)}
              className={cn(
                'flex items-center gap-3 cursor-default',
                index < currentStep && onStepClick && 'cursor-pointer'
              )}
            >
              <motion.div
                animate={{
                  scale: index === currentStep ? 1.1 : 1,
                  backgroundColor: index < currentStep ? '#10B981' : index === currentStep ? '#2563EB' : '#E2E8F0',
                }}
                className={cn(
                  'w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold transition-colors',
                  index <= currentStep ? 'text-white' : 'text-text-muted'
                )}
              >
                {index < currentStep ? <Check className="w-4 h-4" /> : index + 1}
              </motion.div>
              <span className={cn(
                'text-sm font-medium hidden lg:block',
                index === currentStep ? 'text-text-primary' : 'text-text-muted'
              )}>
                {step}
              </span>
            </button>
            {index < steps.length - 1 && (
              <div className="flex-1 mx-3 h-0.5 rounded-full bg-accent">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: index < currentStep ? '100%' : '0%' }}
                  className="h-full rounded-full bg-secondary"
                  transition={{ duration: 0.3 }}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Mobile step indicator */}
      <div className="sm:hidden mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-text-primary">
            Step {currentStep + 1} of {steps.length}
          </span>
          <span className="text-sm text-text-muted">{steps[currentStep]}</span>
        </div>
        <div className="flex gap-1.5">
          {steps.map((_, index) => (
            <motion.div
              key={index}
              animate={{
                backgroundColor: index < currentStep ? '#10B981' : index === currentStep ? '#2563EB' : '#E2E8F0',
              }}
              className="flex-1 h-1.5 rounded-full"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
