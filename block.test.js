const Block = require('./block') ;
const { GENESIS_DATA, MINE_RATE } = require('./config') ;
const cryptoHash = require('./crypto-hash') ;
const hexToBinary = require('hex-to-binary') ;

describe('Block', () => {
    
    const timestamp = 2000 ;
    const lastHash = 'last-hash' ;
    const hash = 'foo-hash' ;
    const data = ['block', 'data'] ;
    const nonce = 1 ;
    const difficulty = 1 ;
    const block = new Block({timestamp, lastHash, hash, data, nonce, difficulty}) ;

    it("has a timestamp, lasstHash, hash, nonce, difficulty and data property", () => {
        expect(block.timestamp).toEqual(timestamp) ;
        expect(block.lastHash).toEqual(lastHash) ;
        expect(block.hash).toEqual(hash) ;
        expect(block.data).toEqual(data) ;
        expect(block.nonce).toEqual(nonce) ;
        expect(block.difficulty).toEqual(difficulty) ;
    }) ;

    describe('genesis()', () => {
        const genesisBlock = Block.genesis() ;


        it('returns a Block instancce', () =>{
            expect(genesisBlock instanceof Block).toBe(true)
        }) ;
 
        it('return the gensis data', () => {
            expect(genesisBlock).toEqual(GENESIS_DATA)
        }) ;
    }) ;

    describe('mineBlock', () => {
        const lastBlock = Block.genesis() ;
        const data = 'mined data' ;
        const minedBlock = Block.mineBlock({lastBlock, data}) ;


        it('return a block instance', () => {
            expect(minedBlock instanceof Block).toBe(true) ;
        }) ;

        it('sets the `lastHash` to be the `hash ` of lastBlock', () => {
            expect(minedBlock.lastHash).toEqual(lastBlock.hash) ;
        }) ;

        it('sets the data', () => {
            expect(minedBlock.data).toEqual(data) ;
        }) ;

        it('sets timestamp', () => {
            expect(minedBlock.timestamp).not.toEqual(undefined) ;
        }) ;

        it('creates a SHA-256 `hash` based on the proper inputs', ()=> {
            expect(minedBlock.hash)
              .toEqual(cryptoHash(
                minedBlock.timestamp, 
                minedBlock.nonce, 
                minedBlock.difficulty, 
                minedBlock.lastHash, 
                data
            )
          ) ;
        }) ;

        it('sets a `hash` that matches the difficulty criteria', () => {
            expect(hexToBinary(minedBlock.hash).substring(0, minedBlock.difficulty))
              .toEqual('0'.repeat(minedBlock.difficulty)) ;
        }) ;

        it('adusts the difficulty', () => {
            const possibleResults = [lastBlock.difficulty+1, lastBlock.difficulty-1] ;
            expect(possibleResults.includes(minedBlock.difficulty))
        }) ;


    }) ;

    describe('adjustDifficulty()', () => {
        it('raises the difficulty for a quickly mined block', () => {
            expect(Block.adjustDifficulty({ 
                originalBlock: block, timestamp: block.timestamp + MINE_RATE - 100
            })).toEqual(block.difficulty+1)
        
        }) ;

        it('raises the difficulty for a slowly mined block', () => {
            expect(Block.adjustDifficulty({ 
                originalBlock: block, timestamp: block.timestamp + MINE_RATE + 100
            })).toEqual(block.difficulty-1)
        }) ;
        
        it('has a lower limit of 1', () => {
            block.difficulty = -1 ;
            expect(Block.adjustDifficulty({originalBlock: block, })).toEqual(1) ;
        })
    
    }) ;


})