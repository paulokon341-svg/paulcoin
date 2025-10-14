;; title: PaulCoin (PAUL)
;; version: 1.0.0
;; summary: PaulCoin is a fungible token with SIP-010 compatible functionality
;; description: A comprehensive fungible token contract for PaulCoin with standard token functionality

;; Token definitions
(define-fungible-token paulcoin)

;; Constants
(define-constant contract-owner tx-sender)
(define-constant err-owner-only (err u100))
(define-constant err-not-token-owner (err u101))
(define-constant err-insufficient-balance (err u102))
(define-constant err-invalid-amount (err u103))
(define-constant err-token-already-exists (err u104))
(define-constant err-transfer-failed (err u105))

;; Token metadata
(define-constant token-name "PaulCoin")
(define-constant token-symbol "PAUL")
(define-constant token-uri "https://paulcoin.io/metadata.json")
(define-constant token-decimals u8)

;; Maximum supply: 1 billion PAUL tokens
(define-constant max-supply u1000000000000000) ;; 1B tokens with 8 decimals

;; Data vars
(define-data-var token-total-supply uint u0)
(define-data-var contract-paused bool false)

;; Data maps
(define-map token-balances principal uint)
(define-map token-allowances {owner: principal, spender: principal} uint)

;; Public functions

;; SIP-010 Standard Functions

;; Transfer tokens
(define-public (transfer (amount uint) (from principal) (to principal) (memo (optional (buff 34))))
  (begin
    (asserts! (not (var-get contract-paused)) (err u106))
    (asserts! (> amount u0) err-invalid-amount)
    (asserts! (is-eq from tx-sender) err-not-token-owner)
    (try! (ft-transfer? paulcoin amount from to))
    (match memo to-print (print to-print) 0x)
    (ok true)
  )
)

;; Get token name
(define-read-only (get-name)
  (ok token-name)
)

;; Get token symbol
(define-read-only (get-symbol)
  (ok token-symbol)
)

;; Get token decimals
(define-read-only (get-decimals)
  (ok token-decimals)
)

;; Get token balance of a principal
(define-read-only (get-balance (who principal))
  (ok (ft-get-balance paulcoin who))
)

;; Get total supply
(define-read-only (get-total-supply)
  (ok (ft-get-supply paulcoin))
)

;; Get token URI
(define-read-only (get-token-uri)
  (ok (some token-uri))
)

;; Admin Functions

;; Mint tokens (only contract owner)
(define-public (mint (amount uint) (to principal))
  (begin
    (asserts! (is-eq tx-sender contract-owner) err-owner-only)
    (asserts! (> amount u0) err-invalid-amount)
    (asserts! (<= (+ (ft-get-supply paulcoin) amount) max-supply) (err u107))
    (try! (ft-mint? paulcoin amount to))
    (ok true)
  )
)

;; Burn tokens
(define-public (burn (amount uint) (from principal))
  (begin
    (asserts! (is-eq tx-sender from) err-not-token-owner)
    (asserts! (> amount u0) err-invalid-amount)
    (try! (ft-burn? paulcoin amount from))
    (ok true)
  )
)

;; Pause/unpause contract (only owner)
(define-public (pause-contract)
  (begin
    (asserts! (is-eq tx-sender contract-owner) err-owner-only)
    (var-set contract-paused true)
    (ok true)
  )
)

(define-public (unpause-contract)
  (begin
    (asserts! (is-eq tx-sender contract-owner) err-owner-only)
    (var-set contract-paused false)
    (ok true)
  )
)

;; Additional utility functions

;; Batch transfer
(define-public (batch-transfer (transfers (list 50 {to: principal, amount: uint, memo: (optional (buff 34))})))
  (begin
    (asserts! (not (var-get contract-paused)) (err u106))
    (ok (map execute-transfer transfers))
  )
)

;; Read-only functions

;; Check if contract is paused
(define-read-only (is-paused)
  (var-get contract-paused)
)

;; Get contract owner
(define-read-only (get-owner)
  contract-owner
)

;; Get maximum supply
(define-read-only (get-max-supply)
  max-supply
)

;; Private functions

;; Execute individual transfer for batch operations
(define-private (execute-transfer (transfer-data {to: principal, amount: uint, memo: (optional (buff 34))}))
  (transfer (get amount transfer-data) tx-sender (get to transfer-data) (get memo transfer-data))
)

;; Initialize contract with initial supply to contract owner
(begin
  (try! (ft-mint? paulcoin u100000000000000 contract-owner)) ;; Mint 100M PAUL to owner initially
  (print "PaulCoin contract initialized with 100M PAUL tokens")
)

