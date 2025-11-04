# Paulbit

A minimal Clarity fungible token implemented with Clarinet.

- Contract: `contracts/paulbit.clar`
- Token: `paulbit` (symbol `PBIT`, 6 decimals)

## Prerequisites
- Clarinet 3.x installed (`clarinet --version`)

## Quick start
```bash
# Validate project and contracts
clarinet check

# Open a local console
clarinet console
```

## Console examples
```clarity
;; Mint 1,000,000 PBIT (with 6 decimals) to the deployer
(contract-call? .paulbit mint u1000000 tx-sender)

;; Transfer 100 PBIT to a recipient
(contract-call? .paulbit transfer u100 'ST3J2GVMMM2R07ZFBJDWTYEYAR8FZH5WKDTFJ9AHA)

;; Read balances and supply
(contract-call? .paulbit get-balance tx-sender)
(contract-call? .paulbit get-total-supply)
```

## Notes
- Only the deployer (stored in `owner`) can mint.
- `transfer` moves tokens from `tx-sender` to a recipient.
