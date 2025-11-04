;; Paulbit fungible token

(define-fungible-token paulbit)

(define-data-var owner principal tx-sender)

(define-constant ERR-NOT-OWNER u100)

(define-public (mint (amount uint) (recipient principal))
  (if (is-eq tx-sender (var-get owner))
      (ft-mint? paulbit amount recipient)
      (err ERR-NOT-OWNER)))

(define-public (transfer (amount uint) (recipient principal))
  (ft-transfer? paulbit amount tx-sender recipient))

(define-read-only (get-balance (who principal))
  (ft-get-balance paulbit who))

(define-read-only (get-total-supply)
  (ft-get-supply paulbit))

(define-read-only (get-owner)
  (var-get owner))

(define-read-only (get-name) "Paulbit")
(define-read-only (get-symbol) "PBIT")
(define-read-only (get-decimals) u6)
