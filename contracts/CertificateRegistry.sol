// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract CertificateRegistry {
    address public issuer;

    struct Certificate {
        uint256 issuedAt;
        bool revoked;
        bool exists;
    }

    mapping(bytes32 => Certificate) private certificates;

    event CertificateIssued(bytes32 indexed certHash, uint256 issuedAt);
    event CertificateRevoked(bytes32 indexed certHash);

    modifier onlyIssuer() {
        require(msg.sender == issuer, "Not authorized");
        _;
    }

    constructor() {
        issuer = msg.sender;
    }

    function issueCertificate(bytes32 certHash) external onlyIssuer {
        require(!certificates[certHash].exists, "Already issued");
        certificates[certHash] = Certificate(block.timestamp, false, true);
        emit CertificateIssued(certHash, block.timestamp);
    }

    function revokeCertificate(bytes32 certHash) external onlyIssuer {
        require(certificates[certHash].exists, "Not found");
        certificates[certHash].revoked = true;
        emit CertificateRevoked(certHash);
    }

    function verifyCertificate(bytes32 certHash)
        external view returns (bool exists, bool revoked, uint256 issuedAt)
    {
        Certificate memory c = certificates[certHash];
        return (c.exists, c.revoked, c.issuedAt);
    }
}