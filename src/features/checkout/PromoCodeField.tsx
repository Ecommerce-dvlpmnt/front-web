"use client"

import { useId, useState, type KeyboardEvent } from "react"
import { Check, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { validatePromoCode, type AppliedPromoCode } from "@/lib/api/referrals"

interface PromoCodeFieldProps {
  applied: AppliedPromoCode | null
  onApply: (promo: AppliedPromoCode | null) => void
  disabled?: boolean
}

/** Промокод вводиться лише вручну; код із посилання сюди не підставляється. */
export function PromoCodeField({ applied, onApply, disabled = false }: PromoCodeFieldProps) {
  const inputId = useId()
  const errorId = `${inputId}-error`
  const [value, setValue] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isChecking, setIsChecking] = useState(false)

  async function handleApply() {
    const code = value.trim()
    if (!code) {
      setError("Введіть промокод")
      return
    }
    setError(null)
    setIsChecking(true)
    try {
      const promo = await validatePromoCode(code)
      if (!promo || !promo.isPromoCode) {
        onApply(null)
        setError("Промокод недійсний або вже використаний")
        return
      }
      onApply(promo)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не вдалося перевірити промокод.")
    } finally {
      setIsChecking(false)
    }
  }

  function handleRemove() {
    onApply(null)
    setValue("")
    setError(null)
  }

  // Enter у полі не повинен відправляти всю форму замовлення.
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") return
    event.preventDefault()
    void handleApply()
  }

  if (applied) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 px-3.5 py-2.5 text-sm">
        <p className="flex min-w-0 items-center gap-2" role="status">
          <Check className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <span className="truncate">
            <span className="font-semibold">{applied.code}</span>
            {applied.discountPercent > 0 ? ` — знижка ${applied.discountPercent}%` : " — код застосовано"}
          </span>
        </p>
        {!disabled && (
          <button
            type="button"
            onClick={handleRemove}
            aria-label={`Видалити промокод ${applied.code}`}
            className="shrink-0 rounded-md p-1 text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="text-sm font-medium">
        Промокод
      </label>
      <div className="flex gap-2">
        <Input
          id={inputId}
          value={value}
          maxLength={32}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="Введіть промокод"
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          onChange={event => {
            setValue(event.target.value)
            setError(null)
          }}
          onKeyDown={handleKeyDown}
        />
        <Button
          type="button"
          variant="outline"
          className="shrink-0 rounded-full"
          disabled={disabled || isChecking}
          onClick={() => void handleApply()}
        >
          {isChecking ? "Перевірка…" : "Застосувати"}
        </Button>
      </div>
      {error && (
        <p id={errorId} className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
