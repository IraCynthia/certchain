export const CONTRACT_ADDRESS = "0x6Ef648b619fb30d20a76D6a0599036900684f46e";

export const ABI = [
  "function issuer() view returns (address)",
  "function issueCertificate(bytes32 certHash)",
  "function revokeCertificate(bytes32 certHash)",
  "function verifyCertificate(bytes32 certHash) view returns (bool exists, bool revoked, uint256 issuedAt)",
];