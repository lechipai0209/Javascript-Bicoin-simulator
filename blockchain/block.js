const { GENESIS_DATA, MINE_RATE } = require('../config') ;
const cryptoHash = require('../util/crypto-hash') ;
const hexToBinary = require('hex-to-binary') ;
class Block{
    constructor({ timestamp, lastHash, hash, data, nonce, difficulty }){
        // 6 necessary info
        this.timestamp = timestamp ;
        this.lastHash = lastHash ;
        this.hash = hash ;
        this.data = data ;
        this.nonce = nonce ;
        this.difficulty = difficulty ;
    }

    static genesis(){
        return new this(GENESIS_DATA)
        // this static method is cool: wirtting a method to generate a new block
    }

    static mineBlock({lastBlock, data}) {
        
        /**
         * a block consists of 6 info: data, lasthash, timestamp, nonce, difficulty, hash
         *
         * direct info: data(user provided), lasthash(user provided), timestamp(auto gen), nonce(auto gen), difficulty(auto gen)
         * indirect info: hash(auto gen)
         * 
         * this function actually mine a block out, but it doesn't really lock on the real chain 
         * and it will be used in blockchain.js as real movement 
         */



        let hash, timestamp ;
        const lastHash = lastBlock.hash ;
        let { difficulty } = lastBlock ;
        let nonce = 0 ;

        do {
            nonce++ ; // nonce goes from 0 to infinity sequentially
            timestamp = Date.now() ;
            difficulty = Block.adjustDifficulty({lastBlock: lastBlock, timestamp}) ;
            hash = cryptoHash(timestamp, lastHash, data, nonce, difficulty) ;
        } while (hexToBinary(hash).substring(0, difficulty) !== '0'.repeat(difficulty)) ;

        return new this({difficulty, nonce, timestamp, lastHash, data, hash}) ;
        // caution: compare in binary form, but return in hex form

    }

    static adjustDifficulty({lastBlock, timestamp}){
        /**
         * ex previous block difficulty: 3, time standard: 1000ms
         * 1~1000 ms: return new difficulty: 4
         * 1001~infinity: return new difficulty: 2
         * at this one adjustment, new difficulty would change only diff 1 from original one 
         */

        let { difficulty } = lastBlock ;
        if(difficulty < 1 ) return 1
        if ( (timestamp - lastBlock.timestamp) >  MINE_RATE )return difficulty-1  ;
        return difficulty + 1 ; 
    }
}

module.exports = Block ;