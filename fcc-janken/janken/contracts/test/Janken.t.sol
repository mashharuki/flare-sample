// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import { ExtensionBase } from "fcc-extension-scaffold/src/ExtensionBase.sol";
import { MockFlareTeeManager } from "fcc-extension-scaffold/test/MockFlareTeeManager.sol";
import { IFlareContractRegistry } from "flare-periphery/src/coston2/IFlareContractRegistry.sol";
import { IMachineManager } from "flare-periphery/src/coston2/IMachineManager.sol";
import { Test } from "forge-std/src/Test.sol";
import { Deploy } from "../script/Deploy.s.sol";
import { PostRegister } from "../script/PostRegister.s.sol";
import { Janken } from "../src/Janken.sol";

contract JankenTest is Test {
    MockFlareTeeManager internal manager;
    Janken internal janken;
    address internal alice = makeAddr("alice");
    address internal bob = makeAddr("bob");
    address internal tee;
    uint256 internal teeKey;

    function setUp() public {
        manager = new MockFlareTeeManager();
        janken = new Janken(address(manager));
        manager.setInstructionsSender(address(janken));
        janken.setExtensionId(manager.EXTENSION_ID());
        (tee, teeKey) = makeAddrAndKey("tee");
        _useTee(tee);
    }

    function test_RecordsTheSignedResult() public {
        uint64 id = janken.createGame(alice, bob);
        bytes memory sig = _sign(teeKey, id, Janken.Outcome.AWins);

        vm.expectEmit(address(janken));
        emit Janken.ResultRecorded(id, Janken.Outcome.AWins);
        vm.prank(makeAddr("anyone"));
        janken.recordResult(id, Janken.Outcome.AWins, sig);
        assertEq(uint8(_outcome(id)), uint8(Janken.Outcome.AWins));

        vm.expectRevert(abi.encodeWithSelector(Janken.AlreadyRecorded.selector, id));
        janken.recordResult(id, Janken.Outcome.AWins, sig);
    }

    // Go 側が実際に出した結果（conformance の正解データ）を、そのまま受け付ける。
    function test_AcceptsTheGoFixture() public {
        string memory fixture = vm.readFile("../conformance/05-result.json");
        string memory request = string(vm.parseJsonBytes(fixture, ".message"));
        (uint64 id, Janken.Outcome outcome, bytes memory sig) =
            abi.decode(vm.parseJsonBytes(fixture, ".result.data"), (uint64, Janken.Outcome, bytes));
        // スキャフォールドの偽 TEE（internal/fakenode）のアドレス
        _useTee(vm.addr(0x4c0883a69102937d6231471b5dbb6204fe5129617082792ae468d01a3f362318));

        uint64 created =
            janken.createGame(vm.parseJsonAddress(request, ".playerA"), vm.parseJsonAddress(request, ".playerB"));
        assertEq(created, id);
        janken.recordResult(id, outcome, sig);
        assertEq(uint8(_outcome(id)), uint8(Janken.Outcome.AWins));
    }

    function test_RefusesAnotherOutcomeThanSigned() public {
        uint64 id = janken.createGame(alice, bob);
        bytes memory sig = _sign(teeKey, id, Janken.Outcome.AWins);
        // 署名の中身が違うと、復元されるのは登録のないアドレスになる
        vm.expectRevert(IMachineManager.TeeNotFound.selector);
        janken.recordResult(id, Janken.Outcome.BWins, sig);
    }

    function test_RefusesAnUnregisteredSigner() public {
        uint64 id = janken.createGame(alice, bob);
        (, uint256 eveKey) = makeAddrAndKey("eve");
        bytes memory sig = _sign(eveKey, id, Janken.Outcome.AWins);
        vm.expectRevert(IMachineManager.TeeNotFound.selector);
        janken.recordResult(id, Janken.Outcome.AWins, sig);
    }

    function test_RefusesAPausedTee() public {
        uint64 id = janken.createGame(alice, bob);
        bytes memory sig = _sign(teeKey, id, Janken.Outcome.AWins);
        manager.setTee(tee, manager.EXTENSION_ID(), IMachineManager.TeeStatus.PAUSED);
        vm.expectRevert(abi.encodeWithSelector(ExtensionBase.SignerNotInProduction.selector, tee));
        janken.recordResult(id, Janken.Outcome.AWins, sig);
    }

    function test_RefusesAnotherTeeOfTheExtension() public {
        uint64 id = janken.createGame(alice, bob);
        (address other, uint256 otherKey) = makeAddrAndKey("other tee");
        manager.setTee(other, manager.EXTENSION_ID(), IMachineManager.TeeStatus.PRODUCTION);
        bytes memory sig = _sign(otherKey, id, Janken.Outcome.AWins);
        vm.expectRevert(abi.encodeWithSelector(Janken.WrongTee.selector, other, tee));
        janken.recordResult(id, Janken.Outcome.AWins, sig);
    }

    function test_RefusesAResultOfAnotherGame() public {
        uint64 first = janken.createGame(alice, bob);
        uint64 second = janken.createGame(alice, bob);
        bytes memory sig = _sign(teeKey, first, Janken.Outcome.AWins);
        vm.expectRevert(IMachineManager.TeeNotFound.selector);
        janken.recordResult(second, Janken.Outcome.AWins, sig);
    }

    function test_RefusesInvalidInput() public {
        vm.expectRevert(Janken.InvalidPlayers.selector);
        janken.createGame(alice, alice);
        vm.expectRevert(Janken.InvalidPlayers.selector);
        janken.createGame(address(0), bob);
        vm.expectRevert(abi.encodeWithSelector(Janken.GameNotFound.selector, uint64(9)));
        janken.recordResult(9, Janken.Outcome.AWins, "");

        uint64 id = janken.createGame(alice, bob);
        vm.expectRevert(Janken.InvalidOutcome.selector);
        janken.recordResult(id, Janken.Outcome.None, "");
    }

    // Both env variables live in this one test: tests run in parallel and share the environment.
    function test_DeployScript() public {
        Deploy d = new Deploy();
        string memory out = "deployments/test-deploy.json";
        vm.setEnv("DEPLOY_OUTPUT", out);

        // FlareTeeManager from the registry, whatever the shell exports
        vm.setEnv("FLARE_TEE_MANAGER", vm.toString(address(0)));
        vm.mockCall(
            address(d.REGISTRY()),
            abi.encodeCall(IFlareContractRegistry.getContractAddressByName, ("FlareTeeManager")),
            abi.encode(address(manager))
        );
        d.run();
        Janken deployed = Janken(vm.parseJsonAddress(vm.readFile(out), ".instructionSender"));
        assertEq(deployed.flareTeeManager(), address(manager));

        // flareTeeManager overrides it
        MockFlareTeeManager other = new MockFlareTeeManager();
        vm.setEnv("FLARE_TEE_MANAGER", vm.toString(address(other)));
        d.run();
        deployed = Janken(vm.parseJsonAddress(vm.readFile(out), ".instructionSender"));
        assertEq(deployed.flareTeeManager(), address(other));
        vm.removeFile(out);
    }

    function test_PostRegisterScript() public {
        // the script broadcasts as the deployer, which owns the contract
        vm.prank(DEFAULT_SENDER);
        Janken fresh = new Janken(address(manager));
        manager.setInstructionsSender(address(fresh));
        vm.setEnv("INSTRUCTION_SENDER", vm.toString(address(fresh)));
        vm.setEnv("EXTENSION_ID", vm.toString(manager.EXTENSION_ID()));

        PostRegister p = new PostRegister();
        p.run();
        assertEq(fresh.extensionId(), manager.EXTENSION_ID());
        p.run(); // re-running with the same id changes nothing
    }

    function _useTee(address _tee) internal {
        address[] memory tees = new address[](1);
        tees[0] = _tee;
        manager.setTees(tees);
    }

    function _outcome(uint64 _id) internal view returns (Janken.Outcome _o) {
        (,,, _o) = janken.games(_id);
    }

    function _sign(uint256 _key, uint64 _id, Janken.Outcome _o) internal view returns (bytes memory) {
        bytes32 digest = janken.resultDigest(_id, alice, bob, _o);
        (uint8 v, bytes32 r, bytes32 s) =
            vm.sign(_key, keccak256(abi.encodePacked("\x19Ethereum Signed Message:\n32", digest)));
        return abi.encodePacked(r, s, v);
    }
}
