import { ethers } from "ethers";
import { network } from "hardhat";

async function main() {
  const { ethers: hhEthers } = await network.connect("bnbTestnet");

  const proposals = [
  ethers.encodeBytes32String("Astana"),
  ethers.encodeBytes32String("Almaty"),
  ethers.encodeBytes32String("Shymkent"),
];

  const ballot = await hhEthers.deployContract("Ballot", [proposals]);
  await ballot.waitForDeployment();

  console.log("Ballot deployed to:", await ballot.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});