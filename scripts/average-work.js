const Blockchain = require('../blockchain') ;

const blockchain = new Blockchain() ;


blockchain.addBlock({data: 'initial'}) ;


let prevTimestamp, nextTimesmtamp, nextBlock, timeDiff, average ;

const times = [] ;

for(let i=0; i<1000; i++){
    prevTimestamp = blockchain.chain[blockchain.lastBlockIndex].timestamp ;

    blockchain.addBlock({ data: `block ${i}`}) ;
    nextBlock = blockchain.chain[blockchain.lastBlockIndex] ;
    
    nextTimesmtamp = nextBlock.timestamp ;
    timeDiff = nextTimesmtamp - prevTimestamp ;
    times.push(timeDiff) ;

    average = times.reduce((total, num) => (total+num))/times.length ;

    console.log(`
        i : ${i},
        Time to mine block: ${timeDiff}ms,
        Difficulty: ${nextBlock.difficulty},
        Average time: ${average}ms.`
    )
}