# PaulCoin Contract API Reference

This document provides detailed documentation for all functions available in the PaulCoin smart contract.

## Table of Contents

- [Public Functions](#public-functions)
  - [Token Operations](#token-operations)
  - [Administrative Functions](#administrative-functions)
- [Read-Only Functions](#read-only-functions)
  - [Token Information](#token-information)
  - [Contract State](#contract-state)
- [Private Functions](#private-functions)
- [Constants](#constants)
- [Data Variables](#data-variables)

## Public Functions

### Token Operations

#### `transfer`

Transfers tokens from one principal to another.

```clarity
(define-public (transfer (amount uint) (from principal) (to principal) (memo (optional (buff 34)))))
```

**Parameters:**
- `amount` (uint): Amount of tokens to transfer (in base units, 8 decimals)
- `from` (principal): Address to transfer from (must be tx-sender)
- `to` (principal): Address to transfer to
- `memo` (optional buff 34): Optional memo for the transfer

**Returns:** `(response bool uint)`

**Errors:**
- `u101`: Not token owner (from ≠ tx-sender)
- `u103`: Invalid amount (amount = 0)
- `u106`: Contract is paused

**Example:**
```clarity
;; Transfer 100 PAUL tokens
(contract-call? .paulcoin transfer u10000000000 tx-sender 'ST2CY5V39NHDPWSXMW9QDT3HC3GD6Q6XX4CFRK9AG (some 0x48656c6c6f))
```

#### `burn`

Burns tokens from the caller's account.

```clarity
(define-public (burn (amount uint) (from principal)))
```

**Parameters:**
- `amount` (uint): Amount of tokens to burn
- `from` (principal): Address to burn from (must be tx-sender)

**Returns:** `(response bool uint)`

**Errors:**
- `u101`: Not token owner (from ≠ tx-sender)
- `u103`: Invalid amount (amount = 0)

**Example:**
```clarity
;; Burn 50 PAUL tokens
(contract-call? .paulcoin burn u5000000000 tx-sender)
```

#### `batch-transfer`

Executes multiple transfers in a single transaction.

```clarity
(define-public (batch-transfer (transfers (list 50 {to: principal, amount: uint, memo: (optional (buff 34))}))))
```

**Parameters:**
- `transfers` (list): List of transfer objects, max 50 transfers

**Returns:** `(response (list 50 (response bool uint)) uint)`

**Errors:**
- `u106`: Contract is paused

**Example:**
```clarity
;; Batch transfer to multiple recipients
(contract-call? .paulcoin batch-transfer 
  (list 
    {to: 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM, amount: u100000000, memo: none}
    {to: 'ST2CY5V39NHDPWSXMW9QDT3HC3GD6Q6XX4CFRK9AG, amount: u200000000, memo: none}
  )
)
```

### Administrative Functions

#### `mint`

Mints new tokens to a specified address. Only callable by contract owner.

```clarity
(define-public (mint (amount uint) (to principal)))
```

**Parameters:**
- `amount` (uint): Amount of tokens to mint
- `to` (principal): Address to mint tokens to

**Returns:** `(response bool uint)`

**Errors:**
- `u100`: Owner only (tx-sender ≠ contract owner)
- `u103`: Invalid amount (amount = 0)
- `u107`: Max supply exceeded

**Example:**
```clarity
;; Mint 1000 PAUL tokens (owner only)
(contract-call? .paulcoin mint u100000000000 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM)
```

#### `pause-contract`

Pauses all token transfers. Only callable by contract owner.

```clarity
(define-public (pause-contract))
```

**Returns:** `(response bool uint)`

**Errors:**
- `u100`: Owner only

**Example:**
```clarity
;; Pause contract (owner only)
(contract-call? .paulcoin pause-contract)
```

#### `unpause-contract`

Resumes token transfers. Only callable by contract owner.

```clarity
(define-public (unpause-contract))
```

**Returns:** `(response bool uint)`

**Errors:**
- `u100`: Owner only

**Example:**
```clarity
;; Unpause contract (owner only)
(contract-call? .paulcoin unpause-contract)
```

## Read-Only Functions

### Token Information

#### `get-name`

Returns the token name.

```clarity
(define-read-only (get-name))
```

**Returns:** `(response (string-ascii 32) uint)` - Always returns "PaulCoin"

#### `get-symbol`

Returns the token symbol.

```clarity
(define-read-only (get-symbol))
```

**Returns:** `(response (string-ascii 32) uint)` - Always returns "PAUL"

#### `get-decimals`

Returns the number of decimals used by the token.

```clarity
(define-read-only (get-decimals))
```

**Returns:** `(response uint uint)` - Always returns 8

#### `get-balance`

Returns the token balance for a given principal.

```clarity
(define-read-only (get-balance (who principal)))
```

**Parameters:**
- `who` (principal): Address to check balance for

**Returns:** `(response uint uint)` - Token balance in base units

**Example:**
```clarity
;; Check balance
(contract-call? .paulcoin get-balance 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM)
```

#### `get-total-supply`

Returns the current total supply of tokens.

```clarity
(define-read-only (get-total-supply))
```

**Returns:** `(response uint uint)` - Current total supply

#### `get-token-uri`

Returns the URI for token metadata.

```clarity
(define-read-only (get-token-uri))
```

**Returns:** `(response (optional (string-utf8 256)) uint)` - Metadata URI

### Contract State

#### `is-paused`

Checks if the contract is currently paused.

```clarity
(define-read-only (is-paused))
```

**Returns:** `bool` - true if paused, false if active

#### `get-owner`

Returns the contract owner address.

```clarity
(define-read-only (get-owner))
```

**Returns:** `principal` - Contract owner address

#### `get-max-supply`

Returns the maximum supply cap for the token.

```clarity
(define-read-only (get-max-supply))
```

**Returns:** `uint` - Maximum supply (1,000,000,000 PAUL with 8 decimals)

## Private Functions

#### `execute-transfer`

Helper function for batch transfers. Executes a single transfer operation.

```clarity
(define-private (execute-transfer (transfer-data {to: principal, amount: uint, memo: (optional (buff 34))})))
```

This function is used internally by `batch-transfer` and cannot be called directly.

## Constants

| Constant | Value | Description |
|----------|-------|-------------|
| `contract-owner` | tx-sender | Address of the contract deployer |
| `token-name` | "PaulCoin" | Human-readable token name |
| `token-symbol` | "PAUL" | Token ticker symbol |
| `token-uri` | "https://paulcoin.io/metadata.json" | Metadata URI |
| `token-decimals` | 8 | Number of decimal places |
| `max-supply` | 1000000000000000 | Maximum token supply (1B with 8 decimals) |

### Error Constants

| Constant | Value | Description |
|----------|-------|-------------|
| `err-owner-only` | (err u100) | Function restricted to contract owner |
| `err-not-token-owner` | (err u101) | Sender doesn't own the tokens |
| `err-insufficient-balance` | (err u102) | Not enough tokens for operation |
| `err-invalid-amount` | (err u103) | Amount must be greater than 0 |
| `err-token-already-exists` | (err u104) | Token already exists |
| `err-transfer-failed` | (err u105) | Transfer operation failed |

## Data Variables

| Variable | Type | Description |
|----------|------|-------------|
| `token-total-supply` | uint | Current total supply (unused, using native ft-get-supply) |
| `contract-paused` | bool | Contract pause state |

## Data Maps

| Map | Key Type | Value Type | Description |
|-----|----------|------------|-------------|
| `token-balances` | principal | uint | Token balances (unused, using native ft balances) |
| `token-allowances` | {owner: principal, spender: principal} | uint | Token allowances (for future use) |

## Usage Notes

### Decimal Precision

All amounts are specified in base units with 8 decimal places:
- 1 PAUL = 100,000,000 base units
- 0.1 PAUL = 10,000,000 base units
- 0.00000001 PAUL = 1 base unit

### Gas Considerations

- Simple transfers: ~1,000 gas
- Batch transfers: ~500 gas per transfer + overhead
- Mint operations: ~1,200 gas
- Read-only functions: ~100 gas

### Security Notes

- All administrative functions require owner authentication
- Transfer functions validate sender ownership
- Contract can be paused for emergency stops
- Maximum supply prevents unlimited inflation