# PaulCoin Documentation

This directory contains comprehensive documentation for the PaulCoin smart contract project.

## Documentation Structure

- [Contract API Reference](contract-api.md) - Detailed function documentation
- [Deployment Guide](deployment.md) - Step-by-step deployment instructions
- [Testing Guide](testing.md) - How to write and run tests
- [Security Considerations](security.md) - Security best practices and audit information

## Contract Overview

PaulCoin is a fungible token smart contract built using Clarity for the Stacks blockchain. It implements standard token functionality with additional features for administrative control and batch operations.

### Key Features

1. **Standard Token Functions**
   - Transfer tokens between addresses
   - Query balances and total supply
   - Get token metadata (name, symbol, decimals)

2. **Administrative Functions**
   - Mint new tokens (owner only)
   - Burn existing tokens
   - Pause/unpause contract operations

3. **Advanced Features**
   - Batch transfers for efficiency
   - Maximum supply cap
   - Emergency pause functionality

### Contract Address

- **Testnet**: `ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM.paulcoin`
- **Mainnet**: TBD

### Token Details

| Property | Value |
|----------|-------|
| Name | PaulCoin |
| Symbol | PAUL |
| Decimals | 8 |
| Initial Supply | 100,000,000 PAUL |
| Max Supply | 1,000,000,000 PAUL |

## Quick References

### Common Function Calls

```clarity
;; Get token balance
(contract-call? .paulcoin get-balance 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM)

;; Transfer tokens
(contract-call? .paulcoin transfer u100000000 tx-sender 'ST2CY5V39NHDPWSXMW9QDT3HC3GD6Q6XX4CFRK9AG none)

;; Get total supply
(contract-call? .paulcoin get-total-supply)
```

### Error Codes

- `u100`: Owner only function
- `u101`: Not token owner
- `u102`: Insufficient balance
- `u103`: Invalid amount
- `u106`: Contract paused
- `u107`: Max supply exceeded

## Development Workflow

1. **Setup**: Install Clarinet and dependencies
2. **Development**: Modify contract and tests
3. **Testing**: Run local tests with `npm test`
4. **Validation**: Check syntax with `clarinet check`
5. **Integration**: Test on local devnet
6. **Deployment**: Deploy to testnet/mainnet

## Support

For technical questions or issues:

- Check existing documentation in this directory
- Review the main [README.md](../README.md)
- Open an issue on GitHub
- Join the Stacks community Discord

## Contributing to Documentation

When contributing to documentation:

1. Follow existing markdown formatting
2. Include code examples where helpful
3. Update table of contents if adding new sections
4. Ensure all links are working
5. Test code examples before submitting