const RATE = 2000n;
export function calculateFee(orderPrice: bigint): bigint {
  //올림인 이유는 값이 0.1이 나와서 반올림이나 내림이 되었을때 0이되는데 이렇게 되면 유저가 수수료0원으로 계속 사고 팔면서 공격을 하기 쉬움
  if (orderPrice % RATE === 0n) {
    return orderPrice / RATE;
  } else {
    return orderPrice / RATE + 1n;
  }
}
