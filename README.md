# PaulCoin (PAUL)

![PaulCoin Logo](https://via.placeholder.com/200x200?text=PAUL)

## Overview

PaulCoin (PAUL) is a fungible token built on the Stacks blockchain, implementing core cryptocurrency functionality with smart contract capabilities. This project contains the complete smart contract implementation using Clarinet, Stacks' development environment for Clarity smart contracts.

## Features

- **Fungible Token**: Standard ERC-20 like functionality on Stacks
- **SIP-010 Compatible**: Follows Stacks Improvement Proposal standards
- **Mint & Burn**: Administrative functions for token supply management
- **Batch Transfers**: Efficient multiple recipient transfers
- **Pause/Unpause**: Emergency contract controls
- **Maximum Supply**: Capped at 1 billion PAUL tokens
- **8 Decimals**: Standard precision for token amounts

## Token Specifications

| Property | Value |
|----------|-------|
| Name | PaulCoin |
| Symbol | PAUL |
| Decimals | 8 |
| Initial Supply | 100,000,000 PAUL |
| Maximum Supply | 1,000,000,000 PAUL |
| Standard | Fungible Token (SIP-010 compatible) |

## Quick Start

### Prerequisites

- [Clarinet](https://github.com/hirosystems/clarinet) installed
- Node.js and npm for testing
- Git for version control

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/paulcoin.git
cd paulcoin

# Install dependencies
npm install

# Check contract syntax
clarinet check

# Run tests
npm test
```

### Contract Deployment

```bash
# Test deployment on local devnet
clarinet integrate

# Deploy to testnet (configure settings/Testnet.toml first)
clarinet deploy --testnet
```

## Project Structure

```
paulcoin/
├── contracts/
│   └── paulcoin.clar          # Main smart contract
├── tests/
│   └── paulcoin.test.ts       # TypeScript tests
├── settings/
│   ├── Devnet.toml           # Local development settings
│   ├── Testnet.toml          # Testnet settings
│   └── Mainnet.toml          # Mainnet settings
├── Clarinet.toml              # Project configuration
├── package.json               # Node.js dependencies
└── README.md                  # This file
```

## Smart Contract Functions

### Public Functions

#### Token Operations
- `transfer(amount, from, to, memo)` - Transfer tokens between addresses
- `mint(amount, to)` - Mint new tokens (owner only)
- `burn(amount, from)` - Burn tokens from address
- `batch-transfer(transfers)` - Transfer to multiple recipients

#### Administrative
- `pause-contract()` - Pause all transfers (owner only)
- `unpause-contract()` - Resume transfers (owner only)

### Read-Only Functions

- `get-name()` - Returns "PaulCoin"
- `get-symbol()` - Returns "PAUL"
- `get-decimals()` - Returns 8
- `get-balance(who)` - Get token balance
- `get-total-supply()` - Get current total supply
- `get-token-uri()` - Get metadata URI
- `get-owner()` - Get contract owner
- `get-max-supply()` - Get maximum supply
- `is-paused()` - Check if contract is paused

## Usage Examples

### Basic Token Transfer

```clarity
;; Transfer 1000 PAUL tokens (with 8 decimals = 100000000000)
(contract-call? .paulcoin transfer u100000000000 tx-sender 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM none)
```

### Check Balance

```clarity
;; Get balance of an address
(contract-call? .paulcoin get-balance 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM)
```

### Mint Tokens (Owner Only)

```clarity
;; Mint 1000 PAUL tokens to an address
(contract-call? .paulcoin mint u100000000000 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM)
```

## Testing

The project includes comprehensive TypeScript tests using Vitest:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

## Development

### Adding New Features

1. Modify the contract in `contracts/paulcoin.clar`
2. Update tests in `tests/paulcoin.test.ts`
3. Run `clarinet check` to validate syntax
4. Run tests with `npm test`
5. Test on devnet with `clarinet integrate`

### Code Style

- Use clear, descriptive function names
- Include comprehensive error handling
- Add comments for complex logic
- Follow Clarity best practices

## Security Considerations

- Contract includes owner-only functions for administrative control
- Pause functionality for emergency stops
- Input validation on all public functions
- Maximum supply cap to prevent inflation
- Transfer restrictions when contract is paused

## Error Codes

| Code | Error | Description |
|------|--------|-------------|
| u100 | err-owner-only | Function restricted to contract owner |
| u101 | err-not-token-owner | Sender doesn't own the tokens |
| u102 | err-insufficient-balance | Not enough tokens for operation |
| u103 | err-invalid-amount | Amount must be greater than 0 |
| u104 | err-token-already-exists | Token already exists |
| u105 | err-transfer-failed | Transfer operation failed |
| u106 | Contract paused | Operations disabled while paused |
| u107 | Max supply exceeded | Would exceed maximum token supply |

## Roadmap

- [ ] Add governance features
- [ ] Implement staking mechanisms
- [ ] Create web interface
- [ ] Add liquidity pool integration
- [ ] Mobile wallet support
- [ ] Multi-signature support

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

- **Documentation**: [Clarinet Documentation](https://docs.hiro.so/clarinet/)
- **Community**: [Stacks Discord](https://discord.gg/stacks)
- **Issues**: [GitHub Issues](https://github.com/yourusername/paulcoin/issues)

## Disclaimer

This software is provided "as is", without warranty of any kind. Use at your own risk. This is experimental software and has not been audited. Do not use in production without proper security review.
 
