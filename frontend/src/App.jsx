import { useState } from "react";
import { BrowserProvider, Contract, keccak256, toUtf8Bytes } from "ethers";
import { CONTRACT_ADDRESS, ABI } from "./config";

function buildCertHash(name, course, year) {
  const normalized = `${name.trim().toLowerCase()}|${course.trim().toLowerCase()}|${year.trim()}`;
  return keccak256(toUtf8Bytes(normalized));
}

export default function App() {
  const [account, setAccount] = useState("");
  const [issuer, setIssuer] = useState("");
  const [name, setName] = useState("");
  const [course, setCourse] = useState("");
  const [year, setYear] = useState("2026");
  const [status, setStatus] = useState("");
  const [txHash, setTxHash] = useState("");
  const [verifyResult, setVerifyResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function getContract(withSigner = false) {
    if (!window.ethereum) {
      throw new Error("MetaMask is not installed.");
    }
    const provider = new BrowserProvider(window.ethereum);
    if (withSigner) {
      const signer = await provider.getSigner();
      return new Contract(CONTRACT_ADDRESS, ABI, signer);
    }
    return new Contract(CONTRACT_ADDRESS, ABI, provider);
  }

  async function connectWallet() {
    try {
      setStatus("");
      if (!window.ethereum) {
        setStatus("MetaMask not found. Please install the MetaMask extension.");
        return;
      }
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      setAccount(accounts[0]);

      const contract = await getContract(false);
      const contractIssuer = await contract.issuer();
      setIssuer(contractIssuer);
      setStatus("Wallet connected.");
    } catch (err) {
      setStatus(`Connection failed: ${err.reason || err.message}`);
    }
  }

  async function handleIssue() {
    try {
      setLoading(true);
      setStatus("");
      setTxHash("");
      setVerifyResult(null);

      if (!name.trim() || !course.trim() || !year.trim()) {
        setStatus("Please enter student name, course, and year.");
        return;
      }

      const certHash = buildCertHash(name, course, year);
      const contract = await getContract(true);
      const tx = await contract.issueCertificate(certHash);
      setStatus("Transaction sent. Waiting for confirmation...");
      const receipt = await tx.wait();
      setTxHash(receipt.hash);
      setStatus(`Certificate issued! Hash: ${certHash}`);
    } catch (err) {
      setStatus(`Issue failed: ${err.reason || err.message}`);
    } finally {
      setLoading(false);
    }
  }

  async function handleRevoke() {
    try {
      setLoading(true);
      setStatus("");
      setTxHash("");
      setVerifyResult(null);

      if (!name.trim() || !course.trim() || !year.trim()) {
        setStatus("Please enter student name, course, and year.");
        return;
      }

      const certHash = buildCertHash(name, course, year);
      const contract = await getContract(true);
      const tx = await contract.revokeCertificate(certHash);
      setStatus("Revocation sent. Waiting for confirmation...");
      const receipt = await tx.wait();
      setTxHash(receipt.hash);
      setStatus(`Certificate revoked! Hash: ${certHash}`);
    } catch (err) {
      setStatus(`Revoke failed: ${err.reason || err.message}`);
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify() {
    try {
      setLoading(true);
      setStatus("");
      setVerifyResult(null);

      if (!name.trim() || !course.trim() || !year.trim()) {
        setStatus("Please enter student name, course, and year.");
        return;
      }

      const certHash = buildCertHash(name, course, year);
      const contract = await getContract(false);
      const [exists, revoked, issuedAt] = await contract.verifyCertificate(certHash);

      if (!exists) {
        setVerifyResult({ label: "NOT FOUND", color: "#b91c1c", detail: certHash });
      } else if (revoked) {
        setVerifyResult({
          label: "REVOKED",
          color: "#b45309",
          detail: `Issued: ${new Date(Number(issuedAt) * 1000).toLocaleString()}`,
        });
      } else {
        setVerifyResult({
          label: "VALID",
          color: "#15803d",
          detail: `Issued: ${new Date(Number(issuedAt) * 1000).toLocaleString()}`,
        });
      }
    } catch (err) {
      setStatus(`Verification failed: ${err.reason || err.message}`);
    } finally {
      setLoading(false);
    }
  }

  const isAdmin =
    account && issuer && account.toLowerCase() === issuer.toLowerCase();

  return (
    <div style={{ maxWidth: 640, margin: "40px auto", fontFamily: "sans-serif", padding: 20 }}>
      <h1>CertChain — Certificate Verification</h1>
      <p style={{ color: "#555" }}>
        Contract: <code>{CONTRACT_ADDRESS}</code>
      </p>

      <div style={{ marginBottom: 20 }}>
        <button onClick={connectWallet} style={{ padding: "8px 14px", cursor: "pointer" }}>
          {account ? "Connected" : "Connect MetaMask"}
        </button>
        {account && (
          <p style={{ fontSize: 14 }}>
            Wallet: <code>{account}</code>{" "}
            {isAdmin ? "(Admin / Issuer)" : "(Public Verifier)"}
          </p>
        )}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
        <input
          placeholder="Student Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ padding: 8 }}
        />
        <input
          placeholder="Course / Program"
          value={course}
          onChange={(e) => setCourse(e.target.value)}
          style={{ padding: 8 }}
        />
        <input
          placeholder="Year (e.g. 2026)"
          value={year}
          onChange={(e) => setYear(e.target.value)}
          style={{ padding: 8 }}
        />
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
        <button onClick={handleIssue} disabled={loading}>
          Issue (admin)
        </button>
        <button onClick={handleRevoke} disabled={loading}>
          Revoke (admin)
        </button>
        <button onClick={handleVerify} disabled={loading}>
          Verify
        </button>
      </div>

      {status && <p style={{ background: "#f3f4f6", padding: 10 }}>{status}</p>}

      {txHash && (
        <p style={{ fontSize: 13 }}>
          Tx Hash:{" "}
          <a
            href={`https://sepolia.etherscan.io/tx/${txHash}`}
            target="_blank"
            rel="noreferrer"
          >
            {txHash}
          </a>
        </p>
      )}

      {verifyResult && (
        <div
          style={{
            border: `2px solid ${verifyResult.color}`,
            color: verifyResult.color,
            padding: 12,
            borderRadius: 6,
            marginTop: 12,
          }}
        >
          <strong>{verifyResult.label}</strong>
          <div style={{ fontSize: 13, marginTop: 4 }}>{verifyResult.detail}</div>
        </div>
      )}
    </div>
  );
}