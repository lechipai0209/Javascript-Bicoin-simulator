const { GENESIS_DATA, MINE_RATE } = require('./config') ;
const cryptoHash = require('./crypto-hash') ;
const hexToBinary = require('hex-to-binary') ;
class Block{
    constructor({ timestamp, lastHash, hash, data, nonce, difficulty }){
        this.timestamp = timestamp ;
        this.lastHash = lastHash ;
        this.hash = hash ;
        this.data = data ;
        this.nonce = nonce ;
        this.difficulty = difficulty ;
    }

    static genesis(){
        return new this(GENESIS_DATA)
    }

    static mineBlock({lastBlock, data}) {
        let hash, timestamp ;
        const lastHash = lastBlock.hash ;
        let { difficulty } = lastBlock ;
        let nonce = 0 ;

        do {
            nonce++ ;
            timestamp = Date.now() ;
            difficulty = Block.adjustDifficulty({lastBlock: lastBlock, timestamp}) ;
            // difficulty 只會是上一個block的正負1，因為每一次都是用lastBlock的difficulty校調
            //不管上一個iteration如何，這一個iteration 都是重新回到lastBlock.difficulty 為基準

            hash = cryptoHash(timestamp, lastHash, data, nonce, difficulty) ;
        } while (hexToBinary(hash).substring(0, difficulty) !== '0'.repeat(difficulty)) ;

        return new this({difficulty, nonce, timestamp, lastHash, data, hash}) ;

    }

    static adjustDifficulty({lastBlock, timestamp}){
        let { difficulty } = lastBlock ;
        if(difficulty < 1 ) return 1
        if ( (timestamp - lastBlock.timestamp) >  MINE_RATE )return difficulty-1  ;
        return difficulty + 1 ; 
    }
}

module.exports = Block ;