// SPDX-License-Identifier: MIT
pragma solidity ^0.8.29;

import {Script} from "forge-std/Script.sol";
import {HighlandFund} from "../src/HighlandFund.sol";

contract DeployHighlandFund is Script {
    function run() external returns (HighlandFund) {
        vm.startBroadcast();
        HighlandFund highlandFund = new HighlandFund();
        vm.stopBroadcast();

        return highlandFund;
    }
}