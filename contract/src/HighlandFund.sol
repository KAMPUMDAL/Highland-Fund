// SPDX-License-Identifier: MIT
pragma solidity ^0.8.29;

contract HighlandFund {
    address public owner;
    uint256 public constant GOAL = 10000 ether;
    uint256 public constant MINIMUM_FUND = 5e18;
    uint256 public totalRaised;

    constructor (){
        owner = msg.sender;
    }

    modifier onlyOwner(){
        require (msg.sender == owner, "You are not the owner");
        _;
    }
    address[] public donors;
    mapping (address => uint256) public donorToAmount;

    event totalReviced(address donor, uint256 amount);
    event totalWithdraw(address owner , uint256 amount);

function fund() public payable{
    require (totalRaised < GOAL , "Hit the goal amount");
   require (msg.value >= MINIMUM_FUND, "Add more amount");
   donors.push(msg.sender);
   donorToAmount[msg.sender]+= msg.value;
   totalRaised += msg.value;
  emit  totalReviced (msg.sender, msg.value);
}
function withdraw (uint256 amount) public onlyOwner{
    require (amount <= totalRaised , "Insufficent Balance");
    totalRaised -= amount;
    (bool success, ) = payable(owner).call{value: amount}("");
    require (success, "Transfer failed!");
    emit totalWithdraw(owner, amount);
}
function getBalance () public view returns (uint256){
    return address(this).balance;
}
function getGoalProgress () public view returns (uint256){
    return (totalRaised * 100)/GOAL;
}
receive () external payable{
    fund();
}
fallback() external payable {
    fund();
}


}
