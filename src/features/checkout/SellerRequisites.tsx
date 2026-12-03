import { shopConfig } from "@/lib/config/shop"

const IBAN_PATTERN = /^UA\d{27}$/

function getSellerRequisites() {
  const { iban, ibanRecipient, ibanEdrpou } = shopConfig.payment
  return {
    recipient: ibanRecipient,
    edrpou: ibanEdrpou,
    iban: IBAN_PATTERN.test(iban) ? iban : "",
  }
}

export function hasSellerRequisites(): boolean {
  const { recipient, edrpou, iban } = getSellerRequisites()
  return Boolean(recipient || edrpou || iban)
}

interface SellerRequisitesProps {
  className?: string
}

/** Public seller (ФОП) requisites taken from NEXT_PUBLIC_IBAN_* env variables. */
export function SellerRequisites({ className = "" }: SellerRequisitesProps) {
  const { recipient, edrpou, iban } = getSellerRequisites()
  if (!recipient && !edrpou && !iban) return null

  return (
    <dl
      className={`grid gap-3 rounded-2xl border border-border/70 bg-muted/40 px-4 py-3 text-sm sm:grid-cols-2 ${className}`}
    >
      {recipient && (
        <div>
          <dt className="text-xs text-muted-foreground">Отримувач</dt>
          <dd className="mt-1 font-medium text-foreground">{recipient}</dd>
        </div>
      )}
      {edrpou && (
        <div>
          <dt className="text-xs text-muted-foreground">РНОКПП / ЄДРПОУ</dt>
          <dd className="mt-1 font-medium text-foreground">{edrpou}</dd>
        </div>
      )}
      {iban && (
        <div className="sm:col-span-2">
          <dt className="text-xs text-muted-foreground">IBAN</dt>
          <dd className="mt-1 break-all font-mono font-medium text-foreground select-all">{iban}</dd>
        </div>
      )}
    </dl>
  )
}
