// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract EvidenceRegistry {

    struct Evidence {
        string hash;
        uint256 timestamp;
        address uploader;
    }

    mapping(string => Evidence) private evidences;

    event EvidenceStored(
        string hash,
        uint256 timestamp,
        address uploader
    );

    function storeEvidence(string memory _hash) public {
        require(bytes(evidences[_hash].hash).length == 0, "Evidence already exists");

        evidences[_hash] = Evidence({
            hash: _hash,
            timestamp: block.timestamp,
            uploader: msg.sender
        });

        emit EvidenceStored(_hash, block.timestamp, msg.sender);
    }

    function verifyEvidence(string memory _hash)
        public
        view
        returns (string memory, uint256, address)
    {
        require(bytes(evidences[_hash].hash).length != 0, "Evidence not found");

        Evidence memory ev = evidences[_hash];
        return (ev.hash, ev.timestamp, ev.uploader);
    }
}