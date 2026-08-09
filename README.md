# Highland Fund

A full-stack decentralized crowdfunding application built with Solidity and Foundry, featuring a live-connected frontend that lets users fund a project, track progress toward a goal, and view real-time donation activity directly on-chain.

## Overview

Highland Fund is a smart contract-based fundraising platform where users connect their wallet, contribute ETH toward a fixed goal, and see the campaign's progress update live. The contract owner can withdraw raised funds, and all activity — donations and withdrawals — is reflected on the page in real time via on-chain events, with no manual refresh needed.

## Tech Stack

**Smart Contract**
- Solidity
- Foundry (Forge, Anvil)

**Frontend**
- HTML, CSS, JavaScript (no framework)
- ethers.js v6
- MetaMask wallet integration

## Features

- Connect wallet via MetaMask
- Fund the project with a custom ETH amount (enforced minimum donation)
- Live progress bar showing percentage of goal reached
- Real-time donor list, generated from on-chain events
- Owner-only withdraw panel (only visible/usable by the contract deployer)
- Automatic UI updates when donations or withdrawals occur, via contract event listeners
- Automatic reconnect handling if the wallet's network changes mid-session

## Smart Contract

`HighlandFund.sol` includes:

- `fund()` — accept ETH donations above a minimum threshold, until the goal is reached
- `withdraw(uint256 amount)` — owner-only withdrawal of raised funds
- `getBalance()` — current contract ETH balance
- `getGoalProgress()` — percentage of goal reached
- `totalReviced` / `totalWithdraw` events — emitted on every donation and withdrawal, used to drive live frontend updates

## Getting Started

### Prerequisites
- [Foundry](https://book.getfoundry.sh/getting-started/installation) installed
- MetaMask browser extension

### Running locally

**1. Start a local blockchain**
```bash
anvil
```

**2. Deploy the contract**
```bash
forge script script/DeployHighlandFund.s.sol --rpc-url http://127.0.0.1:8545 --private-key <anvil-account-key> --broadcast
```
Copy the deployed contract address from the output.

**3. Configure the frontend**

In `frontend/highland.js`, set:
```js
const contractAddress = "your-deployed-address-here";
```

**4. Connect MetaMask to your local chain**

Add a custom network in MetaMask:
- RPC URL: `http://127.0.0.1:8545`
- Chain ID: matches your Anvil instance
- Import one of Anvil's printed test accounts using its private key

**5. Open the frontend**

Open `frontend/highland.html` (e.g. via VS Code Live Server), connect your wallet, and start funding.

## Testing

Contract logic is tested with Foundry:
```bash
forge test
```

## Project Status

Actively in development — currently deployed and tested on a local Anvil chain. Testnet deployment planned next.

## Note

This project is for learning and portfolio purposes, built while studying Solidity and Foundry through structured coursework, with the contract, tests, and frontend integration built and debugged independently.
