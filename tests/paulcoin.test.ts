import { describe, expect, it, beforeEach } from "vitest";

const accounts = simnet.getAccounts();
const deployer = accounts.get("deployer")!;
const wallet1 = accounts.get("wallet_1")!;
const wallet2 = accounts.get("wallet_2")!;
const wallet3 = accounts.get("wallet_3")!;

const contractName = "paulcoin";

describe("PaulCoin Contract Tests", () => {
  beforeEach(() => {
    // Reset simnet state before each test
  });

  describe("Contract Initialization", () => {
    it("should initialize with correct token metadata", () => {
      const nameResult = simnet.callReadOnlyFn(contractName, "get-name", [], deployer);
      expect(nameResult.result).toBeOk(Cl.stringAscii("PaulCoin"));

      const symbolResult = simnet.callReadOnlyFn(contractName, "get-symbol", [], deployer);
      expect(symbolResult.result).toBeOk(Cl.stringAscii("PAUL"));

      const decimalsResult = simnet.callReadOnlyFn(contractName, "get-decimals", [], deployer);
      expect(decimalsResult.result).toBeOk(Cl.uint(8));
    });

    it("should set correct contract owner", () => {
      const ownerResult = simnet.callReadOnlyFn(contractName, "get-owner", [], deployer);
      expect(ownerResult.result).toBeStandardPrincipal(deployer);
    });

    it("should have correct initial supply", () => {
      const supplyResult = simnet.callReadOnlyFn(contractName, "get-total-supply", [], deployer);
      expect(supplyResult.result).toBeOk(Cl.uint(100000000000000)); // 100M tokens with 8 decimals
    });

    it("should have correct max supply", () => {
      const maxSupplyResult = simnet.callReadOnlyFn(contractName, "get-max-supply", [], deployer);
      expect(maxSupplyResult.result).toBeUint(1000000000000000); // 1B tokens with 8 decimals
    });

    it("should initialize as unpaused", () => {
      const pausedResult = simnet.callReadOnlyFn(contractName, "is-paused", [], deployer);
      expect(pausedResult.result).toBeBool(false);
    });

    it("should give initial supply to deployer", () => {
      const balanceResult = simnet.callReadOnlyFn(contractName, "get-balance", [Cl.standardPrincipal(deployer)], deployer);
      expect(balanceResult.result).toBeOk(Cl.uint(100000000000000));
    });
  });

  describe("Token Transfer Functionality", () => {
    it("should transfer tokens successfully", () => {
      const transferAmount = 1000000000; // 10 PAUL
      const transferResult = simnet.callPublicFn(
        contractName,
        "transfer",
        [Cl.uint(transferAmount), Cl.standardPrincipal(deployer), Cl.standardPrincipal(wallet1), Cl.none()],
        deployer
      );
      expect(transferResult.result).toBeOk(Cl.bool(true));

      // Check balances after transfer
      const senderBalance = simnet.callReadOnlyFn(contractName, "get-balance", [Cl.standardPrincipal(deployer)], deployer);
      const receiverBalance = simnet.callReadOnlyFn(contractName, "get-balance", [Cl.standardPrincipal(wallet1)], deployer);
      
      expect(senderBalance.result).toBeOk(Cl.uint(100000000000000 - transferAmount));
      expect(receiverBalance.result).toBeOk(Cl.uint(transferAmount));
    });

    it("should fail transfer with invalid amount (zero)", () => {
      const transferResult = simnet.callPublicFn(
        contractName,
        "transfer",
        [Cl.uint(0), Cl.standardPrincipal(deployer), Cl.standardPrincipal(wallet1), Cl.none()],
        deployer
      );
      expect(transferResult.result).toBeErr(Cl.uint(103)); // err-invalid-amount
    });

    it("should fail transfer from non-owner account", () => {
      const transferResult = simnet.callPublicFn(
        contractName,
        "transfer",
        [Cl.uint(1000000000), Cl.standardPrincipal(deployer), Cl.standardPrincipal(wallet1), Cl.none()],
        wallet2
      );
      expect(transferResult.result).toBeErr(Cl.uint(101)); // err-not-token-owner
    });

    it("should transfer with memo", () => {
      const memo = Cl.some(Cl.bufferFromUtf8("Test memo"));
      const transferResult = simnet.callPublicFn(
        contractName,
        "transfer",
        [Cl.uint(500000000), Cl.standardPrincipal(deployer), Cl.standardPrincipal(wallet1), memo],
        deployer
      );
      expect(transferResult.result).toBeOk(Cl.bool(true));
    });
  });

  describe("Minting Functionality", () => {
    it("should allow owner to mint tokens", () => {
      const mintAmount = 1000000000; // 10 PAUL
      const mintResult = simnet.callPublicFn(
        contractName,
        "mint",
        [Cl.uint(mintAmount), Cl.standardPrincipal(wallet1)],
        deployer
      );
      expect(mintResult.result).toBeOk(Cl.bool(true));

      // Check recipient balance
      const balanceResult = simnet.callReadOnlyFn(contractName, "get-balance", [Cl.standardPrincipal(wallet1)], deployer);
      expect(balanceResult.result).toBeOk(Cl.uint(mintAmount));

      // Check total supply increased
      const supplyResult = simnet.callReadOnlyFn(contractName, "get-total-supply", [], deployer);
      expect(supplyResult.result).toBeOk(Cl.uint(100000000000000 + mintAmount));
    });

    it("should reject minting by non-owner", () => {
      const mintResult = simnet.callPublicFn(
        contractName,
        "mint",
        [Cl.uint(1000000000), Cl.standardPrincipal(wallet1)],
        wallet2
      );
      expect(mintResult.result).toBeErr(Cl.uint(100)); // err-owner-only
    });

    it("should reject minting zero amount", () => {
      const mintResult = simnet.callPublicFn(
        contractName,
        "mint",
        [Cl.uint(0), Cl.standardPrincipal(wallet1)],
        deployer
      );
      expect(mintResult.result).toBeErr(Cl.uint(103)); // err-invalid-amount
    });

    it("should reject minting beyond max supply", () => {
      // Try to mint more than the remaining supply
      const excessiveAmount = 900000000000001; // More than remaining 900M
      const mintResult = simnet.callPublicFn(
        contractName,
        "mint",
        [Cl.uint(excessiveAmount), Cl.standardPrincipal(wallet1)],
        deployer
      );
      expect(mintResult.result).toBeErr(Cl.uint(107)); // max supply exceeded
    });
  });

  describe("Burning Functionality", () => {
    beforeEach(() => {
      // Transfer some tokens to wallet1 for burning tests
      simnet.callPublicFn(
        contractName,
        "transfer",
        [Cl.uint(1000000000), Cl.standardPrincipal(deployer), Cl.standardPrincipal(wallet1), Cl.none()],
        deployer
      );
    });

    it("should allow token holder to burn tokens", () => {
      const burnAmount = 500000000; // 5 PAUL
      const burnResult = simnet.callPublicFn(
        contractName,
        "burn",
        [Cl.uint(burnAmount), Cl.standardPrincipal(wallet1)],
        wallet1
      );
      expect(burnResult.result).toBeOk(Cl.bool(true));

      // Check balance decreased
      const balanceResult = simnet.callReadOnlyFn(contractName, "get-balance", [Cl.standardPrincipal(wallet1)], deployer);
      expect(balanceResult.result).toBeOk(Cl.uint(1000000000 - burnAmount));

      // Check total supply decreased
      const supplyResult = simnet.callReadOnlyFn(contractName, "get-total-supply", [], deployer);
      expect(supplyResult.result).toBeOk(Cl.uint(100000000000000 - burnAmount));
    });

    it("should reject burning by non-token-owner", () => {
      const burnResult = simnet.callPublicFn(
        contractName,
        "burn",
        [Cl.uint(500000000), Cl.standardPrincipal(wallet1)],
        wallet2
      );
      expect(burnResult.result).toBeErr(Cl.uint(101)); // err-not-token-owner
    });

    it("should reject burning zero amount", () => {
      const burnResult = simnet.callPublicFn(
        contractName,
        "burn",
        [Cl.uint(0), Cl.standardPrincipal(wallet1)],
        wallet1
      );
      expect(burnResult.result).toBeErr(Cl.uint(103)); // err-invalid-amount
    });
  });

  describe("Pause/Unpause Functionality", () => {
    it("should allow owner to pause contract", () => {
      const pauseResult = simnet.callPublicFn(contractName, "pause-contract", [], deployer);
      expect(pauseResult.result).toBeOk(Cl.bool(true));

      const pausedResult = simnet.callReadOnlyFn(contractName, "is-paused", [], deployer);
      expect(pausedResult.result).toBeBool(true);
    });

    it("should allow owner to unpause contract", () => {
      // First pause
      simnet.callPublicFn(contractName, "pause-contract", [], deployer);
      
      // Then unpause
      const unpauseResult = simnet.callPublicFn(contractName, "unpause-contract", [], deployer);
      expect(unpauseResult.result).toBeOk(Cl.bool(true));

      const pausedResult = simnet.callReadOnlyFn(contractName, "is-paused", [], deployer);
      expect(pausedResult.result).toBeBool(false);
    });

    it("should reject pause by non-owner", () => {
      const pauseResult = simnet.callPublicFn(contractName, "pause-contract", [], wallet1);
      expect(pauseResult.result).toBeErr(Cl.uint(100)); // err-owner-only
    });

    it("should reject unpause by non-owner", () => {
      simnet.callPublicFn(contractName, "pause-contract", [], deployer);
      
      const unpauseResult = simnet.callPublicFn(contractName, "unpause-contract", [], wallet1);
      expect(unpauseResult.result).toBeErr(Cl.uint(100)); // err-owner-only
    });

    it("should block transfers when paused", () => {
      // Pause contract
      simnet.callPublicFn(contractName, "pause-contract", [], deployer);

      // Try to transfer
      const transferResult = simnet.callPublicFn(
        contractName,
        "transfer",
        [Cl.uint(1000000000), Cl.standardPrincipal(deployer), Cl.standardPrincipal(wallet1), Cl.none()],
        deployer
      );
      expect(transferResult.result).toBeErr(Cl.uint(106)); // contract paused
    });

    it("should block batch transfers when paused", () => {
      // Pause contract
      simnet.callPublicFn(contractName, "pause-contract", [], deployer);

      // Try batch transfer
      const transfers = Cl.list([
        Cl.tuple({
          to: Cl.standardPrincipal(wallet1),
          amount: Cl.uint(1000000000),
          memo: Cl.none()
        })
      ]);

      const batchResult = simnet.callPublicFn(contractName, "batch-transfer", [transfers], deployer);
      expect(batchResult.result).toBeErr(Cl.uint(106)); // contract paused
    });
  });

  describe("Batch Transfer Functionality", () => {
    it("should execute batch transfers successfully", () => {
      const transfers = Cl.list([
        Cl.tuple({
          to: Cl.standardPrincipal(wallet1),
          amount: Cl.uint(1000000000), // 10 PAUL
          memo: Cl.none()
        }),
        Cl.tuple({
          to: Cl.standardPrincipal(wallet2),
          amount: Cl.uint(2000000000), // 20 PAUL
          memo: Cl.some(Cl.bufferFromUtf8("Batch transfer"))
        })
      ]);

      const batchResult = simnet.callPublicFn(contractName, "batch-transfer", [transfers], deployer);
      expect(batchResult.result).toBeOk(Cl.list([Cl.ok(Cl.bool(true)), Cl.ok(Cl.bool(true))]));

      // Check balances
      const balance1 = simnet.callReadOnlyFn(contractName, "get-balance", [Cl.standardPrincipal(wallet1)], deployer);
      const balance2 = simnet.callReadOnlyFn(contractName, "get-balance", [Cl.standardPrincipal(wallet2)], deployer);
      
      expect(balance1.result).toBeOk(Cl.uint(1000000000));
      expect(balance2.result).toBeOk(Cl.uint(2000000000));
    });

    it("should handle empty batch transfer list", () => {
      const emptyTransfers = Cl.list([]);
      const batchResult = simnet.callPublicFn(contractName, "batch-transfer", [emptyTransfers], deployer);
      expect(batchResult.result).toBeOk(Cl.list([]));
    });
  });

  describe("Token URI and Metadata", () => {
    it("should return correct token URI", () => {
      const uriResult = simnet.callReadOnlyFn(contractName, "get-token-uri", [], deployer);
      expect(uriResult.result).toBeOk(Cl.some(Cl.stringUtf8("https://paulcoin.io/metadata.json")));
    });
  });

  describe("Edge Cases and Error Handling", () => {
    it("should handle balance queries for addresses with zero balance", () => {
      const balanceResult = simnet.callReadOnlyFn(contractName, "get-balance", [Cl.standardPrincipal(wallet3)], deployer);
      expect(balanceResult.result).toBeOk(Cl.uint(0));
    });

    it("should maintain consistent total supply across operations", () => {
      const initialSupply = simnet.callReadOnlyFn(contractName, "get-total-supply", [], deployer);
      
      // Mint some tokens
      simnet.callPublicFn(contractName, "mint", [Cl.uint(1000000000)], deployer);
      
      const afterMintSupply = simnet.callReadOnlyFn(contractName, "get-total-supply", [], deployer);
      
      // Transfer tokens to wallet1
      simnet.callPublicFn(
        contractName,
        "transfer",
        [Cl.uint(500000000), Cl.standardPrincipal(deployer), Cl.standardPrincipal(wallet1), Cl.none()],
        deployer
      );
      
      // Burn tokens from wallet1
      simnet.callPublicFn(contractName, "burn", [Cl.uint(200000000), Cl.standardPrincipal(wallet1)], wallet1);
      
      const finalSupply = simnet.callReadOnlyFn(contractName, "get-total-supply", [], deployer);
      
      // Total supply should be: initial + mint - burn
      const expectedSupply = 100000000000000 + 1000000000 - 200000000;
      expect(finalSupply.result).toBeOk(Cl.uint(expectedSupply));
    });
  });
});
