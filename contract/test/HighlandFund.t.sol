//SPDX-License-Identifier: MIT
pragma solidity ^0.8.29;

import {Test , console} from "forge-std/Test.sol";
import {HighlandFund} from "../src/HighlandFund.sol";

contract TestHighlandFund is Test {

    HighlandFund highlandFund;
    address public donor ;
    receive() external payable {}
     address owner;
    function setUp () external {
        highlandFund = new HighlandFund();
        owner = address(this);


    }
      function testFund () public {
       donor = makeAddr("donor");

        vm.deal(donor , 10 ether);

        vm.prank(donor);
        highlandFund.fund{value: 5 ether }();
        
        assertEq(highlandFund.totalRaised(), 5 ether);

    }
    function testFundMin () external {
        donor = makeAddr ("donor");
        vm.deal(donor , 10 ether);

        vm.expectRevert("Add more amount");
        vm.prank(donor);
        highlandFund.fund{value : 2 ether}();

    }
    function testWithdraw () public {
        donor = makeAddr("donor");
        vm.deal(donor , 10 ether);
        vm.prank(donor);
        highlandFund.fund{value: 7 ether}();
        assertEq(highlandFund.totalRaised(), 7 ether);
        uint256 ownerBalanceBefore = owner.balance;

        vm.prank(owner);
        highlandFund.withdraw(7 ether);
        uint256 ownerBalanceAfter = owner.balance;

        assertEq(ownerBalanceAfter , ownerBalanceBefore + 7 ether);
        assertEq (highlandFund.getBalance(), 0);

 }
 function testStrangerWithdraw () external {
    address alex = makeAddr("alex");   
    vm.expectRevert("You are not the owner");
    vm.prank(alex);
    highlandFund.withdraw(address(this).balance);
 }

}