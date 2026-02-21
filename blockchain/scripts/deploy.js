import hre from "hardhat";

async function main() {
    const EvidenceRegistry = await hre.ethers.getContractFactory("EvidenceRegistry");
    const contract = await EvidenceRegistry.deploy();

    await contract.waitForDeployment();

    console.log("Contract deployed to:", await contract.getAddress());
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});