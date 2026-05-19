import type { SocialPlatform } from '../../types/social'

interface Props {
  selected: SocialPlatform[]
  onChange: (platforms: SocialPlatform[]) => void
  connectedPlatforms: SocialPlatform[]
  disabled?: boolean
}

const PLATFORMS: Array<{
  id: SocialPlatform
  label: string
  color: string
  bg: string
  icon: string
}> = [
  { id: 'tiktok', label: 'TikTok', color: 'text-[#fe2c55]', bg: 'bg-[#fe2c55]/10', icon: '♪' },
  { id: 'facebook', label: 'Facebook', color: 'text-[#1877f2]', bg: 'bg-[#1877f2]/10', icon: 'f' },
]

export default function PlatformSelector({ selected, onChange, connectedPlatforms, disabled }: Props) {
  function toggle(platform: SocialPlatform) {
    if (disabled) return
    if (selected.includes(platform)) {
      onChange(selected.filter((p) => p !== platform))
    } else {
      onChange([...selected, platform])
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {PLATFORMS.map(({ id, label, color, bg, icon }) => {
        const isSelected = selected.includes(id)
        const isConnected = connectedPlatforms.includes(id)

        return (
          <button
            key={id}
            type="button"
            onClick={() => toggle(id)}
            disabled={disabled}
            className={[
              'flex items-center gap-2 rounded-[10px] border px-3.5 py-2 text-sm font-semibold transition-all',
              isSelected
                ? `border-transparent ${bg} ${color}`
                : 'border-[rgba(0,0,0,0.1)] text-ink-3 hover:border-[rgba(0,0,0,0.2)] hover:text-ink',
              disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
            ].join(' ')}
          >
            <span
              className={[
                'flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold',
                isSelected ? `${bg} ${color}` : 'bg-zinc-100 text-ink-3',
              ].join(' ')}
            >
              {icon}
            </span>
            {label}
            {isConnected && (
              <span className="ml-0.5 h-1.5 w-1.5 rounded-full bg-emerald-400" title="Conectado" />
            )}
          </button>
        )
      })}
    </div>
  )
}
