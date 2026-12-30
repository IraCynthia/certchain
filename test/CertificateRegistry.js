const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CertificateRegistry", function () {
  let registry, owner, other, certHash;

  beforeEach(async function () {
    [owner, other] = await ethers.getSigners();
    const Registry = await ethers.getContractFactory("CertificateRegistry");
    registry = await Registry.deploy();
    await registry.waitForDeployment();
    certHash = ethers.keccak256(
      ethers.toUtf8Bytes("Alice|BSc Computer Science|2026")
    );
  });

  it("sets the deployer as issuer", async function () {
    expect(await registry.issuer()).to.equal(owner.address);
  });

  it("lets the issuer issue and verify a certificate", async function () {
    await registry.issueCertificate(certHash);
    const [exists, revoked, issuedAt] = await registry.verifyCertificate(certHash);
    expect(exists).to.equal(true);
    expect(revoked).to.equal(false);
    expect(issuedAt).to.be.gt(0);
  });

  it("rejects issuing from a non-issuer", async function () {
    await expect(
      registry.connect(other).issueCertificate(certHash)
    ).to.be.revertedWith("Not authorized");
  });

  it("rejects issuing the same certificate twice", async function () {
    await registry.issueCertificate(certHash);
    await expect(registry.issueCertificate(certHash)).to.be.revertedWith(
      "Already issued"
    );
  });

  it("lets the issuer revoke a certificate", async function () {
    await registry.issueCertificate(certHash);
    await registry.revokeCertificate(certHash);
    const [exists, revoked] = await registry.verifyCertificate(certHash);
    expect(exists).to.equal(true);
    expect(revoked).to.equal(true);
  });

  it("returns exists = false for an unknown certificate", async function () {
    const [exists] = await registry.verifyCertificate(certHash);
    expect(exists).to.equal(false);
  });
});