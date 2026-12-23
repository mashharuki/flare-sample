// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import { ExtensionBase } from "fcc-extension-scaffold/src/ExtensionBase.sol";

/// @title Janken
/// @notice 秘密のじゃんけん。試合を作り、TEE が署名した結果だけを記録する。
/// 手は TEE に直接届くので、暗号文も含めてこのコントラクトには一切届かない。
/// @dev 学習用のサンプルで、監査は受けていない。
contract Janken is ExtensionBase {
    /// @notice 結果。Go 側の outcome と同じ番号。
    enum Outcome {
        None,
        AWins,
        BWins,
        Draw
    }

    struct Game {
        address playerA;
        address playerB;
        address teeId;
        Outcome outcome;
    }

    /// @notice TEE が署名する結果の先頭につける目印。Go 側の resultTag と同じ。
    // forge-lint: disable-next-line(unsafe-typecast)
    bytes32 public constant RESULT_TAG = bytes32("JANKEN_RESULT_V1");

    /// @notice 最後に作った試合の番号。1 から始まる。
    uint64 public gameCount;

    mapping(uint64 gameId => Game) public games;

    event GameCreated(uint64 indexed gameId, address indexed playerA, address indexed playerB, address teeId);
    event ResultRecorded(uint64 indexed gameId, Outcome outcome);

    error InvalidPlayers();
    error GameNotFound(uint64 gameId);
    error AlreadyRecorded(uint64 gameId);
    error InvalidOutcome();
    error WrongTee(address signer, address teeId);

    constructor(address _flareTeeManager) ExtensionBase(_flareTeeManager) { }

    /// @notice 試合を作り、判定する TEE を登録済みの中から1台決める。
    /// プレイヤーは、その TEE の公開鍵で手を暗号化する。
    function createGame(address _playerA, address _playerB) external returns (uint64 _gameId) {
        require(_playerA != address(0) && _playerB != address(0) && _playerA != _playerB, InvalidPlayers());
        address teeId = _randomTee()[0];
        _gameId = ++gameCount;
        games[_gameId] = Game(_playerA, _playerB, teeId, Outcome.None);
        emit GameCreated(_gameId, _playerA, _playerB, teeId);
    }

    /// @notice 結果を記録する。正しさは TEE の署名が示すので、誰が送ってもよい。
    function recordResult(uint64 _gameId, Outcome _outcome, bytes calldata _signature) external {
        Game storage g = games[_gameId];
        require(g.teeId != address(0), GameNotFound(_gameId));
        require(g.outcome == Outcome.None, AlreadyRecorded(_gameId));
        require(_outcome != Outcome.None, InvalidOutcome());

        // _teeSigner は、この拡張に登録された稼働中の TEE の署名でなければ revert する
        address signer = _teeSigner(resultDigest(_gameId, g.playerA, g.playerB, _outcome), _signature);
        require(signer == g.teeId, WrongTee(signer, g.teeId));

        g.outcome = _outcome;
        emit ResultRecorded(_gameId, _outcome);
    }

    /// @notice TEE が署名するメッセージのハッシュ。Go 側の messageArgs と同じ並び。
    function resultDigest(uint64 _gameId, address _playerA, address _playerB, Outcome _outcome)
        public
        pure
        returns (bytes32)
    {
        return keccak256(abi.encode(RESULT_TAG, _gameId, _playerA, _playerB, _outcome));
    }
}
