import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Users,

  Calendar,
  Shuffle,
  RotateCcw,
  Check,
  HelpCircle,
} from 'lucide-react';
import { useGroups } from '@/hooks/useGroups';
import { formatCurrency } from '@/utils/formatCurrency';
import StepWizard from '@/components/shared/StepWizard';
import TooltipInfo from '@/components/shared/TooltipInfo';
import ConfirmModal from '@/components/shared/ConfirmModal';

const steps = ['Group Info', 'Members', 'Start Date', 'Payout', 'Review'];

export default function CreateGroup() {
  const [currentStep, setCurrentStep] = useState(0);
  const [showConfirm, setShowConfirm] = useState(false);
  const [inviteCode, setInviteCode] = useState(null);
  const [copied, setCopied] = useState(false);
  const [creationError, setCreationError] = useState('');
  const [isCreating, setIsCreating] = useState(false); // Track group creation loading
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    maxMembers: 6,
    contributionAmount: 5000,
    startDate: '',
    payoutMethod: 'rotation',
    duration: 6,
  });
  const [errors, setErrors] = useState({});
  const { createGroup } = useGroups();
  const navigate = useNavigate();

  const updateField = (field, value) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      // Duration auto-equals number of members
      if (field === 'maxMembers') updated.duration = value;
      return updated;
    });
    setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const duration = formData.duration || formData.maxMembers;

  const validateStep = () => {
    const newErrors = {};
    if (currentStep === 0) {
      if (!formData.name.trim()) newErrors.name = 'Group name is required';
      if (formData.name.length > 40) newErrors.name = 'Name must be under 40 characters';
    }
    if (currentStep === 1) {
      if (formData.maxMembers < 2) newErrors.maxMembers = 'Minimum 2 members';
      if (formData.maxMembers > 20) newErrors.maxMembers = 'Maximum 20 members';
      if (formData.contributionAmount < 500) newErrors.contributionAmount = 'Minimum PKR 500';
    }
    if (currentStep === 2) {
      if (!formData.startDate) newErrors.startDate = 'Start date is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep()) {
      if (currentStep < steps.length - 1) {
        setCurrentStep(prev => prev + 1);
      }
    }
  };

  const prevStep = () => {
    if (currentStep > 0) setCurrentStep(prev => prev - 1);
  };

  const handleConfirm = async () => {
    try {
      setCreationError('');
      setIsCreating(true);
      
      const result = await createGroup({ 
        name: formData.name,
        description: formData.description,
        maxMembers: formData.maxMembers,
        contributionAmount: formData.contributionAmount,
        startDate: formData.startDate,
        payoutMethod: formData.payoutMethod,
        duration: duration
      });
      
      if (!result?.success) {
        throw new Error(result?.error || 'Failed to create group. Please try again.');
      }

      setInviteCode(result.invite_code);
      setShowConfirm(false);

    } catch (err) {
      setCreationError(err.message);
    } finally {
      setIsCreating(false);
    }
  };

  const copyInviteCode = () => {
    navigator.clipboard.writeText(inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const totalPool = formData.maxMembers * formData.contributionAmount * duration;
  const payoutPerPerson = formData.maxMembers * formData.contributionAmount;

  const slideVariants = {
    enter: { opacity: 0, x: 50 },
    center: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -50 },
  };

  return (
    <div className="max-w-2xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <button onClick={() => navigate(-1)} className="btn-ghost mb-4">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <h1 className="text-2xl sm:text-3xl font-bold text-text-primary mb-2">Create a New Circle</h1>
        <p className="text-text-secondary mb-6">Set up your savings group in a few easy steps</p>
      </motion.div>

      <StepWizard steps={steps} currentStep={currentStep} onStepClick={setCurrentStep} />

      <div className="card-static p-5 sm:p-8">
        {creationError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-error-light text-error text-sm px-4 py-3 rounded-xl mb-6 font-medium"
          >
            {creationError}
          </motion.div>
        )}
        
        <AnimatePresence mode="wait">
          {/* Step 1: Group Info */}
          {currentStep === 0 && (
            <motion.div key="step0" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }}>
              <h2 className="text-lg font-bold text-text-primary mb-1">Group Information</h2>
              <p className="text-sm text-text-muted mb-6">Give your circle a name and description</p>

              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-text-primary mb-2">Group Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    placeholder="e.g., College Fund Circle"
                    className={`input-field ${errors.name ? 'error' : ''}`}
                  />
                  {errors.name && <p className="text-xs text-error mt-1.5">{errors.name}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-text-primary mb-2">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => updateField('description', e.target.value)}
                    placeholder="What is this circle for? (optional)"
                    rows={3}
                    className="input-field resize-none"
                  />
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 2: Members & Contribution */}
          {currentStep === 1 && (
            <motion.div key="step1" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }}>
              <h2 className="text-lg font-bold text-text-primary mb-1">Members & Contribution</h2>
              <p className="text-sm text-text-muted mb-6">Set the group size and contribution amount</p>

              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-text-primary mb-2 flex items-center gap-2">
                    Number of Members
                    <TooltipInfo content="The total number of people who can join this circle. Each member contributes equally." />
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      type="range"
                      min={2}
                      max={20}
                      value={formData.maxMembers}
                      onChange={(e) => updateField('maxMembers', parseInt(e.target.value))}
                      className="flex-1 accent-primary"
                    />
                    <div className="w-16 h-10 rounded-xl bg-primary-50 flex items-center justify-center">
                      <span className="text-lg font-bold text-primary">{formData.maxMembers}</span>
                    </div>
                  </div>
                  {errors.maxMembers && <p className="text-xs text-error mt-1.5">{errors.maxMembers}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-text-primary mb-2 flex items-center gap-2">
                    Monthly Contribution
                    <TooltipInfo content="The fixed amount each member pays every month into the pool." />
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-text-muted">PKR</span>
                    <input
                      type="number"
                      value={formData.contributionAmount}
                      onChange={(e) => updateField('contributionAmount', parseInt(e.target.value) || 0)}
                      className={`input-field pl-12 ${errors.contributionAmount ? 'error' : ''}`}
                      min={500}
                    />
                  </div>
                  {errors.contributionAmount && <p className="text-xs text-error mt-1.5">{errors.contributionAmount}</p>}
                </div>

                <div className="p-4 bg-secondary-50 rounded-2xl">
                  <p className="text-sm text-secondary-dark font-medium">
                    💡 Each member receives <strong>{formatCurrency(payoutPerPerson)}</strong> when it's their turn
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 3: Start Date */}
          {currentStep === 2 && (
            <motion.div key="step2" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }}>
              <h2 className="text-lg font-bold text-text-primary mb-1">Start Date</h2>
              <p className="text-sm text-text-muted mb-6">When should this circle begin?</p>

              <div className="space-y-5">
                <div className="p-4 bg-primary-50 rounded-2xl">
                  <p className="text-sm text-primary font-medium">
                    ⏱ Duration is automatically set to <strong>{duration} months</strong> (one per member)
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-text-primary mb-2">Start Date *</label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => updateField('startDate', e.target.value)}
                    className={`input-field ${errors.startDate ? 'error' : ''}`}
                    min={new Date().toISOString().split('T')[0]}
                  />
                  {errors.startDate && <p className="text-xs text-error mt-1.5">{errors.startDate}</p>}
                </div>

                <div className="p-4 bg-secondary-50 rounded-2xl">
                  <p className="text-sm text-secondary-dark font-medium">
                    📊 Total pool over {duration} months: <strong>{formatCurrency(totalPool)}</strong>
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 4: Payout Method */}
          {currentStep === 3 && (
            <motion.div key="step3" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }}>
              <h2 className="text-lg font-bold text-text-primary mb-1">Payout Method</h2>
              <p className="text-sm text-text-muted mb-6">Choose how payouts are distributed</p>

              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => updateField('payoutMethod', 'rotation')}
                  className={`w-full p-5 rounded-2xl border-2 text-left transition-all ${
                    formData.payoutMethod === 'rotation'
                      ? 'border-primary bg-primary-50'
                      : 'border-border hover:border-primary/30'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      formData.payoutMethod === 'rotation' ? 'gradient-primary' : 'bg-accent'
                    }`}>
                      <RotateCcw className={`w-5 h-5 ${formData.payoutMethod === 'rotation' ? 'text-white' : 'text-text-muted'}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-text-primary">Scheduled Rotation</h3>
                        {formData.payoutMethod === 'rotation' && <Check className="w-5 h-5 text-primary" />}
                      </div>
                      <p className="text-sm text-text-muted mt-1">
                        Members receive payouts in a fixed order. Predictable and transparent — great for beginners.
                      </p>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => updateField('payoutMethod', 'random')}
                  className={`w-full p-5 rounded-2xl border-2 text-left transition-all ${
                    formData.payoutMethod === 'random'
                      ? 'border-primary bg-primary-50'
                      : 'border-border hover:border-primary/30'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      formData.payoutMethod === 'random' ? 'gradient-primary' : 'bg-accent'
                    }`}>
                      <Shuffle className={`w-5 h-5 ${formData.payoutMethod === 'random' ? 'text-white' : 'text-text-muted'}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-text-primary">Random Selection</h3>
                        {formData.payoutMethod === 'random' && <Check className="w-5 h-5 text-primary" />}
                      </div>
                      <p className="text-sm text-text-muted mt-1">
                        Payout order is randomly determined each month. Adds excitement but less predictable.
                      </p>
                    </div>
                  </div>
                </button>
              </div>
            </motion.div>
          )}

          {/* Step 5: Review */}
          {currentStep === 4 && (
            <motion.div key="step4" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }}>
              <h2 className="text-lg font-bold text-text-primary mb-1">Review & Confirm</h2>
              <p className="text-sm text-text-muted mb-6">Double-check your circle details</p>

              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    { label: 'Group Name', value: formData.name },
                    { label: 'Members', value: `${formData.maxMembers} people` },
                    { label: 'Monthly Contribution', value: formatCurrency(formData.contributionAmount) },
                    { label: 'Duration', value: `${duration} months` },
                    { label: 'Start Date', value: formData.startDate || 'Not set' },
                    { label: 'Payout Method', value: formData.payoutMethod === 'rotation' ? 'Scheduled Rotation' : 'Random Selection' },
                    { label: 'Payout Per Member', value: formatCurrency(payoutPerPerson) },
                    { label: 'Total Pool', value: formatCurrency(totalPool) },
                  ].map((item, i) => (
                    <div key={i} className="p-4 bg-background rounded-xl">
                      <p className="text-xs text-text-muted mb-1">{item.label}</p>
                      <p className="text-sm font-semibold text-text-primary">{item.value}</p>
                    </div>
                  ))}
                </div>

                {formData.description && (
                  <div className="p-4 bg-background rounded-xl">
                    <p className="text-xs text-text-muted mb-1">Description</p>
                    <p className="text-sm text-text-secondary">{formData.description}</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-border-light">
          <button
            onClick={prevStep}
            className={`btn-ghost ${currentStep === 0 ? 'invisible' : ''}`}
          >
            <ArrowLeft className="w-4 h-4" /> Previous
          </button>

          {currentStep < steps.length - 1 ? (
            <button onClick={nextStep} className="btn-primary">
              Next <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button 
              onClick={() => setShowConfirm(true)} 
              className="btn-primary"
            >
              <Check className="w-4 h-4" /> Create Circle
            </button>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleConfirm}
        title="Create Circle?"
        message={`You're about to create "${formData.name}" with ${formData.maxMembers} members contributing ${formatCurrency(formData.contributionAmount)}/month. Continue?`}
        confirmLabel="Create Circle"
        loading={isCreating}
      />

      {/* Invite Code Modal */}
      {inviteCode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-xl text-center"
          >
            <h3 className="text-xl font-bold text-text-primary mb-4">✅ Group Created!</h3>
            <p className="text-sm text-text-secondary mb-6">Share this code with members<br/>to invite them to join:</p>
            <div className="bg-accent rounded-2xl p-6 mb-6 border-2 border-dashed border-primary">
              <p className="text-3xl font-mono font-bold text-primary tracking-widest">{inviteCode}</p>
            </div>
            <div className="flex gap-3">
              <button onClick={copyInviteCode} className="btn-secondary flex-1 py-3 font-semibold">
                {copied ? '✓ Copied!' : 'Copy Code'}
              </button>
              <button 
                onClick={() => {
                  setInviteCode(null);
                  navigate('/groups/list'); // or fetchUserGroups if passed down, but navigate works and page might refresh from layout context
                }} 
                className="btn-primary flex-1 py-3 font-semibold"
              >
                Done
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
