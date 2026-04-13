import { ethers } from "https://cdn.jsdelivr.net/npm/ethers@6.13.1/dist/ethers.min.js";

const contractAddress = "0x9581cAb581BDe7b176B2A269040c7Ec8C06B2645";

const contractABI = [
  {
    "inputs":[{"internalType":"bytes32[]","name":"proposalNames","type":"bytes32[]"}],
    "stateMutability":"nonpayable",
    "type":"constructor"
  },
  {
    "inputs":[],
    "name":"chairperson",
    "outputs":[{"internalType":"address","name":"","type":"address"}],
    "stateMutability":"view",
    "type":"function"
  },
  {
    "inputs":[{"internalType":"address","name":"to","type":"address"}],
    "name":"delegate",
    "outputs":[],
    "stateMutability":"nonpayable",
    "type":"function"
  },
  {
    "inputs":[{"internalType":"address","name":"voter","type":"address"}],
    "name":"giveRightToVote",
    "outputs":[],
    "stateMutability":"nonpayable",
    "type":"function"
  },
  {
    "inputs":[{"internalType":"uint256","name":"","type":"uint256"}],
    "name":"proposals",
    "outputs":[
      {"internalType":"bytes32","name":"name","type":"bytes32"},
      {"internalType":"uint256","name":"voteCount","type":"uint256"}
    ],
    "stateMutability":"view",
    "type":"function"
  },
  {
    "inputs":[{"internalType":"uint256","name":"proposal","type":"uint256"}],
    "name":"vote",
    "outputs":[],
    "stateMutability":"nonpayable",
    "type":"function"
  },
  {
    "inputs":[],
    "name":"winnerName",
    "outputs":[{"internalType":"bytes32","name":"winnerName_","type":"bytes32"}],
    "stateMutability":"view",
    "type":"function"
  }
];

let provider;
let signer;
let contract;

const connectBtn = document.getElementById("connectBtn");
const walletAddress = document.getElementById("walletAddress");
const statusText = document.getElementById("status");

const voterAddressInput = document.getElementById("voterAddress");
const giveRightBtn = document.getElementById("giveRightBtn");

const delegateAddressInput = document.getElementById("delegateAddress");
const delegateBtn = document.getElementById("delegateBtn");

const loadProposalsBtn = document.getElementById("loadProposalsBtn");
const proposalList = document.getElementById("proposalList");

const winnerBtn = document.getElementById("winnerBtn");
const winnerName = document.getElementById("winnerName");

function setStatus(message) {
  statusText.textContent = message;
}

function bytes32ToString(value) {
  try {
    return ethers.decodeBytes32String(value);
  } catch {
    return value;
  }
}

async function connectWallet() {
  if (!window.ethereum) {
    alert("Установи MetaMask");
    return;
  }

  await window.ethereum.request({ method: "eth_requestAccounts" });

  provider = new ethers.BrowserProvider(window.ethereum);
  signer = await provider.getSigner();
  contract = new ethers.Contract(contractAddress, contractABI, signer);

  const address = await signer.getAddress();
  walletAddress.textContent = address;

  setStatus("Кошелёк подключен");
}

async function giveRightToVote() {
  try {
    const voter = voterAddressInput.value.trim();
    const tx = await contract.giveRightToVote(voter);
    await tx.wait();
    setStatus("Право голоса выдано");
  } catch (error) {
    console.error(error);
    alert(error.reason || error.message);
  }
}

async function delegateVote() {
  try {
    const to = delegateAddressInput.value.trim();
    const tx = await contract.delegate(to);
    await tx.wait();
    setStatus("Голос делегирован");
  } catch (error) {
    console.error(error);
    alert(error.reason || error.message);
  }
}

async function voteForProposal(index) {
  try {
    const tx = await contract.vote(index);
    await tx.wait();
    setStatus("Голос отправлен");
  } catch (error) {
    console.error(error);
    alert(error.reason || error.message);
  }
}

async function loadProposals() {
  proposalList.innerHTML = "";
  let i = 0;

  while (true) {
    try {
      const proposal = await contract.proposals(i);
      const name = bytes32ToString(proposal.name);
      const votes = proposal.voteCount.toString();

      const div = document.createElement("div");
      div.className = "proposal-item";

      div.innerHTML = `
        <div>
          <b>${i+1}. ${name}</b><br>
          Голосов: ${votes}
        </div>
        <button data-index="${i}">Голосовать</button>
      `;

      proposalList.appendChild(div);
      i++;
    } catch {
      break;
    }
  }

  document.querySelectorAll("#proposalList button").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const index = Number(btn.dataset.index);
      await voteForProposal(index);
    });
  });

  setStatus("Предложения загружены");
}

async function showWinner() {
  try {
    const winner = await contract.winnerName();
    winnerName.textContent = bytes32ToString(winner);
    setStatus("Победитель определён");
  } catch (error) {
    console.error(error);
    alert(error.reason || error.message);
  }
}

connectBtn.addEventListener("click", connectWallet);
giveRightBtn.addEventListener("click", giveRightToVote);
delegateBtn.addEventListener("click", delegateVote);
loadProposalsBtn.addEventListener("click", loadProposals);
winnerBtn.addEventListener("click", showWinner);