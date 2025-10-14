# PaulCoin Deployment Guide

This guide walks through deploying the PaulCoin smart contract to different Stacks networks.

## Prerequisites

Before deploying, ensure you have:

- [Clarinet](https://github.com/hirosystems/clarinet) installed
- A funded Stacks wallet for deployment
- Node.js and npm for testing
- Git for version control

## Pre-Deployment Checklist

1. **Contract Validation**
   ```bash
   clarinet check
   ```

2. **Run Tests**
   ```bash
   npm test
   ```

3. **Integration Testing**
   ```bash
   clarinet integrate
   ```

## Local Development (Devnet)

### 1. Start Local Environment

```bash
# Start local Stacks blockchain
clarinet integrate
```

This starts a local blockchain with:
- Pre-funded test accounts
- Fast block times (1-2 seconds)
- Full debugging capabilities

### 2. Deploy Contract

The contract will be automatically deployed when you start the integration environment.

### 3. Interact with Contract

```bash
# In the Clarinet console
(contract-call? .paulcoin get-name)
(contract-call? .paulcoin get-total-supply)
```

## Testnet Deployment

### 1. Configure Testnet Settings

Edit `settings/Testnet.toml`:

```toml
[network]
name = "testnet"
node_rpc_address = "https://stacks-node-api.testnet.stacks.co"

[accounts.deployer]
mnemonic = "your twelve word mnemonic phrase here for testnet deployment"
balance = 100_000_000 # Initial STX balance in micro-STX

[[contracts]]
path = "contracts/paulcoin.clar"
name = "paulcoin"
deployer = "deployer"
```

**Security Note**: Never commit real mnemonics to version control.

### 2. Fund Deployment Account

1. Get testnet STX from the [Stacks Testnet Faucet](https://explorer.stacks.co/sandbox/faucet?chain=testnet)
2. Ensure you have enough STX for deployment fees (~0.1 STX minimum)

### 3. Deploy to Testnet

```bash
# Deploy all contracts to testnet
clarinet deploy --testnet

# Or deploy specific contract
clarinet deploy --testnet --plan-path deployments/default.plan.yaml
```

### 4. Verify Deployment

```bash
# Check deployment status
clarinet console --testnet

# Verify contract functions
(contract-call? .paulcoin get-name)
(contract-call? .paulcoin get-balance tx-sender)
```

### 5. Post-Deployment Testing

```bash
# Run integration tests against testnet
npm run test:testnet
```

## Mainnet Deployment

**⚠️ WARNING**: Mainnet deployment is permanent and costs real STX. Test thoroughly on testnet first.

### 1. Security Review

Before mainnet deployment:

- [ ] Code audit completed
- [ ] All tests passing
- [ ] Security vulnerabilities addressed
- [ ] Business logic verified
- [ ] Multi-signature setup (if required)

### 2. Configure Mainnet Settings

Edit `settings/Mainnet.toml`:

```toml
[network]
name = "mainnet"
node_rpc_address = "https://stacks-node-api.mainnet.stacks.co"

[accounts.deployer]
mnemonic = "your mainnet mnemonic - keep secure"
balance = 100_000_000

[[contracts]]
path = "contracts/paulcoin.clar"
name = "paulcoin"
deployer = "deployer"
```

### 3. Final Pre-flight Checks

```bash
# Final contract validation
clarinet check

# Final test run
npm test

# Dry run deployment
clarinet deploy --testnet --dry-run
```

### 4. Deploy to Mainnet

```bash
# Deploy to mainnet - IRREVERSIBLE
clarinet deploy --mainnet

# Monitor transaction
```

### 5. Post-Deployment Verification

1. **Contract Verification**
   ```bash
   # Verify contract deployed correctly
   clarinet console --mainnet
   (contract-call? .paulcoin get-name)
   ```

2. **Update Documentation**
   - Update README with mainnet contract address
   - Update API documentation
   - Create deployment announcement

## Deployment Plans

### Custom Deployment Plan

Create `deployments/mainnet.plan.yaml`:

```yaml
---
plan:
  batches:
    - id: 0
      transactions:
        - contract-publish:
            contract-name: 'paulcoin'
            expected-sender: ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM
            cost: 55380
            path: contracts/paulcoin.clar
```

### Deploy with Custom Plan

```bash
clarinet deploy --plan-path deployments/mainnet.plan.yaml --mainnet
```

## Contract Addresses

After deployment, update these addresses:

### Testnet
```
Contract: ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM.paulcoin
```

### Mainnet
```
Contract: TBD (update after deployment)
```

## Post-Deployment Tasks

### 1. Token Distribution

After deployment, the contract owner can mint initial tokens:

```clarity
;; Mint tokens to initial recipients
(contract-call? .paulcoin mint u50000000000000 'SP1ABC...) ;; 500M PAUL
(contract-call? .paulcoin mint u30000000000000 'SP2DEF...) ;; 300M PAUL
```

### 2. Contract Management

Set up administrative processes:

```clarity
;; Transfer ownership (if needed)
;; Note: Current contract doesn't support ownership transfer
;; Consider adding this function for production use

;; Pause contract for maintenance
(contract-call? .paulcoin pause-contract)

;; Unpause after maintenance
(contract-call? .paulcoin unpause-contract)
```

### 3. Monitoring and Maintenance

- Set up monitoring for contract interactions
- Monitor token transfers and supply changes
- Watch for unusual activity
- Plan for contract upgrades (if needed)

## Troubleshooting

### Common Deployment Issues

1. **Insufficient Balance**
   ```
   Error: Account balance insufficient
   ```
   Solution: Add more STX to deploying account

2. **Contract Name Conflict**
   ```
   Error: Contract name already exists
   ```
   Solution: Choose a different contract name

3. **Network Connection Issues**
   ```
   Error: Network timeout
   ```
   Solution: Check network settings and try again

### Getting Help

- [Stacks Discord](https://discord.gg/stacks)
- [Clarinet Documentation](https://docs.hiro.so/clarinet/)
- [GitHub Issues](https://github.com/yourusername/paulcoin/issues)

## Security Considerations

1. **Private Key Management**
   - Use hardware wallets for mainnet deployments
   - Never share or commit private keys
   - Use multi-signature for high-value contracts

2. **Contract Verification**
   - Verify contract source code after deployment
   - Use deterministic builds when possible
   - Audit contract before mainnet deployment

3. **Emergency Procedures**
   - Document pause/unpause procedures
   - Plan for security incident response
   - Consider upgrade mechanisms

## Cost Estimation

Deployment costs (approximate):

- **Testnet**: Free (using testnet STX)
- **Mainnet**: 0.05-0.2 STX (depends on contract size)
- **Contract interactions**: 0.00001-0.001 STX per call

Plan accordingly and maintain sufficient STX balance for operations.