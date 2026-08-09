const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

let provider;
let signer;
let contract;
let connectedAddress;

// ---- Wallet connection ----

async function connectWallet() {
  if (!window.ethereum) {
    alert("Please install MetaMask to use this app.");
    return;
  }

  provider = new ethers.BrowserProvider(window.ethereum);
  await provider.send("eth_requestAccounts", []);
  signer = await provider.getSigner();
  contract = new ethers.Contract(contractAddress, highlandFundAbi, signer);
  connectedAddress = await signer.getAddress();

  console.log("Connected wallet:", connectedAddress);

  await loadContractInfo();
  await updateGoalProgress();
  await loadDonors();
  await checkIfOwner();
  listenForEvents();
}

// ---- Feature 3: Goal + minimum display ----

async function loadContractInfo() {
  if (!contract) return;

  const goal = await contract.GOAL();
  const minimum = await contract.MINIMUM_FUND();

  document.querySelector("#goal-amount").textContent =
    `${ethers.formatEther(goal)} ETH`;
  document.querySelector("#min-amount").textContent =
    `${ethers.formatEther(minimum)} ETH`;

  const fundInput = document.querySelector("#fund-amount");
  fundInput.min = ethers.formatEther(minimum);
}

// ---- Existing: Fund flow ----

async function fundProject() {
  if (!contract) {
    alert("Connect your wallet first.");
    return;
  }

  const amountInput = document.querySelector("#fund-amount");
  const amountValue = amountInput.value;

  if (!amountValue || Number(amountValue) <= 0) {
    alert("Enter a valid amount to fund.");
    return;
  }

  try {
    const tx = await contract.fund({ value: ethers.parseEther(amountValue) });
    console.log("Transaction sent:", tx.hash);
    await tx.wait();
    console.log("Transaction confirmed");
    amountInput.value = "";
    await updateGoalProgress();
    await loadDonors();
  } catch (err) {
    console.error("Funding failed:", err);
    alert("Transaction failed: " + (err.reason || err.message));
  }
}

async function updateGoalProgress() {
  if (!contract) return;

  const progress = await contract.getGoalProgress();
  const balance = await contract.getBalance();

  const amountEl = document.querySelector(".rendering-funded-amount");
  if (amountEl) {
    amountEl.textContent =
      `${ethers.formatEther(balance)} ETH raised (${progress}% of goal)`;
  }

  const progressBar = document.querySelector("#progress-bar");
  if (progressBar) {
    const clampedProgress = Math.min(Number(progress), 100);
    progressBar.style.width = `${clampedProgress}%`;
  }
}

// ---- Feature 1: Withdraw (owner only) ----

async function checkIfOwner() {
  if (!contract || !connectedAddress) return;

  const ownerAddress = await contract.owner();
  const isOwner = ownerAddress.toLowerCase() === connectedAddress.toLowerCase();

  const withdrawSection = document.querySelector("#withdraw-section");
  withdrawSection.style.display = isOwner ? "block" : "none";
}

async function withdrawFunds() {
  if (!contract) {
    alert("Connect your wallet first.");
    return;
  }

  const amountInput = document.querySelector("#withdraw-amount");
  const amountValue = amountInput.value;

  if (!amountValue || Number(amountValue) <= 0) {
    alert("Enter a valid amount to withdraw.");
    return;
  }

  try {
    const tx = await contract.withdraw(ethers.parseEther(amountValue));
    console.log("Withdraw transaction sent:", tx.hash);
    await tx.wait();
    console.log("Withdraw confirmed");
    amountInput.value = "";
    await updateGoalProgress();
  } catch (err) {
    console.error("Withdraw failed:", err);
    alert("Withdraw failed: " + (err.reason || err.message));
  }
}

// ---- Feature 2: Donor list ----

async function loadDonors() {
  if (!contract) return;

  const donorList = document.querySelector("#donor-list");

  const events = await contract.queryFilter("totalReviced", 0, "latest");
  const uniqueDonors = [...new Set(events.map((e) => e.args.donor))];

  if (uniqueDonors.length === 0) {
    donorList.innerHTML = `<li class="empty-state">No donations yet</li>`;
    return;
  }

  donorList.innerHTML = "";

  for (const donor of uniqueDonors) {
    const amount = await contract.donorToAmount(donor);
    const li = document.createElement("li");
    const shortAddress = `${donor.slice(0, 6)}...${donor.slice(-4)}`;

    li.innerHTML = `
      <span class="donor-address">${shortAddress}</span>
      <span class="donor-amount">${ethers.formatEther(amount)} ETH</span>
    `;
    donorList.appendChild(li);
  }
}

// ---- Feature 4: Live event updates ----

function listenForEvents() {
  if (!contract) return;

  contract.on("totalReviced", async (donor, amount) => {
    console.log("New donation received:", donor, ethers.formatEther(amount));
    await updateGoalProgress();
    await loadDonors();
  });

  contract.on("totalWithdraw", async (owner, amount) => {
    console.log("Withdrawal made:", owner, ethers.formatEther(amount));
    await updateGoalProgress();
  });
}

// ---- Network change safety ----

if (window.ethereum) {
  window.ethereum.on("chainChanged", () => {
    window.location.reload();
  });
}

// ---- Wire up buttons ----

document.addEventListener("DOMContentLoaded", () => {
  const fundButton = document.querySelector("#fund-button");
  const withdrawButton = document.querySelector("#withdraw-button");

  fundButton.addEventListener("click", async () => {
    if (!contract) {
      await connectWallet();
    }
    await fundProject();
  });

  withdrawButton.addEventListener("click", async () => {
    if (!contract) {
      await connectWallet();
    }
    await withdrawFunds();
  });
});