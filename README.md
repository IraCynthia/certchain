# CertChain — Certificate Verification DApp

A decentralized certificate issuance, verification, and revocation system built to reduce fraudulent certificates and replace slow manual verification in Rwanda.

## Architecture & Stack
- **Smart Contract:** Solidity, Hardhat (`CertificateRegistry.sol`)
- **Network:** Ethereum Sepolia Testnet
- **Frontend:** React (Vite), ethers.js, MetaMask

## Deployed Contract
- **Contract Address:** `0x6Ef648b619fb30d20a76D6a0599036900684f46e`
- **Explorer:** https://sepolia.etherscan.io/address/0x6Ef648b619fb30d20a76D6a0599036900684f46e

## Core Functions
- `issuer()` — returns the authorized issuer address
- `issueCertificate(bytes32 certHash)` — issues a certificate hash (issuer only, no duplicates)
- `verifyCertificate(bytes32 certHash)` — returns existence/validity/revocation status (`VALID`, `NOT FOUND`, or `REVOKED`)
- `revokeCertificate(bytes32 certHash)` — revokes a previously issued certificate (issuer only)

## Local Setup & Verification

### 1. Smart Contracts (Hardhat)
Create `certchain/.env` (do **not** commit this file or use a mainnet private key):
```env
SEPOLIA_RPC_URL=your_sepolia_rpc_url
PRIVATE_KEY=your_metamask_test_private_key
