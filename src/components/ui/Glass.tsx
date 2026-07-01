import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  delay?: number;
}

export function GlassCard({ children, className = '', hover = false, delay = 0 }: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={hover ? { y: -2, transition: { duration: 0.2 } } : undefined}
      className={`glass rounded-2xl ${hover ? 'shimmer-border cursor-pointer' : ''} ${className}`}
    >
      {children}
    </motion.div>
  );
}

interface GlassButtonProps {
  children?: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: ReactNode;
  loading?: boolean;
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
}

export function GlassButton({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  loading,
  className = '',
  disabled,
  onClick,
  type = 'button',
}: GlassButtonProps) {
  const variants = {
    primary: 'bg-gradient-to-r from-accent to-rose text-white shadow-lg shadow-accent-glow/20 hover:shadow-accent-glow/40',
    secondary: 'glass text-white/90 hover:bg-white/10',
    ghost: 'text-white/60 hover:text-white hover:bg-white/5',
    danger: 'bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/30',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs gap-1.5',
    md: 'px-5 py-2.5 text-sm gap-2',
    lg: 'px-7 py-3.5 text-base gap-2.5',
  };

  return (
    <motion.button
      whileHover={{ scale: disabled || loading ? 1 : 1.02 }}
      whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
      className={`inline-flex items-center justify-center rounded-xl font-medium transition-all duration-200 ${variants[variant]} ${sizes[size]} ${className} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      disabled={disabled || loading}
      onClick={onClick}
      type={type}
    >
      {loading ? (
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
        />
      ) : icon}
      {children}
    </motion.button>
  );
}

interface GlassInputProps {
  label?: string;
  hint?: string;
  value: string | number;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  className?: string;
}

export function GlassInput({ label, hint, value, onChange, type = 'text', placeholder, className = '' }: GlassInputProps) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && <label className="text-xs font-medium text-white/50 uppercase tracking-wider">{label}</label>}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="glass-input"
      />
      {hint && <p className="text-xs text-white/30">{hint}</p>}
    </div>
  );
}

interface GlassTextareaProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  className?: string;
}

export function GlassTextarea({ label, value, onChange, placeholder, rows = 4, className = '' }: GlassTextareaProps) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && <label className="text-xs font-medium text-white/50 uppercase tracking-wider">{label}</label>}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="glass-input"
      />
    </div>
  );
}

interface GlassSelectProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  className?: string;
}

export function GlassSelect({ label, value, onChange, options, className = '' }: GlassSelectProps) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && <label className="text-xs font-medium text-white/50 uppercase tracking-wider">{label}</label>}
      <select value={value} onChange={(e) => onChange(e.target.value)} className="glass-input">
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-[#1a1025]">
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

interface ToggleProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function GlassToggle({ label, checked, onChange }: ToggleProps) {
  return (
    <label className="flex items-center justify-between gap-3 cursor-pointer group">
      <span className="text-sm text-white/70 group-hover:text-white/90 transition-colors">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors duration-300 ${checked ? 'bg-accent' : 'bg-white/10'}`}
      >
        <motion.div
          animate={{ x: checked ? 20 : 2 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-md"
        />
      </button>
    </label>
  );
}

interface BadgeProps {
  children: ReactNode;
  color?: 'purple' | 'pink' | 'cyan' | 'green';
}

export function Badge({ children, color = 'purple' }: BadgeProps) {
  const colors = {
    purple: 'bg-accent/20 text-accent-light border-accent/30',
    pink: 'bg-rose/20 text-rose border-rose/30',
    cyan: 'bg-cyan-400/20 text-cyan-300 border-cyan-400/30',
    green: 'bg-emerald-400/20 text-emerald-300 border-emerald-400/30',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${colors[color]}`}>
      {children}
    </span>
  );
}
