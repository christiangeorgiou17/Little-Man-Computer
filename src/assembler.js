import { BranchInstruction, OperatorInstruction, SystemInstruction, AssignmentInstruction } from "./instructiongenerator.js"


const INSTRUCTION_TABLE = {
    "HLT": "000",
    "ADD": "1",
    "SUB": "2",
    "STA": "3",
    "LDA": "5",
    // 4 for Errors
    "BRA": "6",
    "BRZ": "7",
    "BRP": "8",
    "INP": "901",
    "OUT": "902"
}


export const MEMORY = [
    "000", "000", "000", "000", "000", "000", "000", "000", "000", "000",
    "000", "000", "000", "000", "000", "000", "000", "000", "000", "000",
    "000", "000", "000", "000", "000", "000", "000", "000", "000", "000",
    "000", "000", "000", "000", "000", "000", "000", "000", "000", "000",
    "000", "000", "000", "000", "000", "000", "000", "000", "000", "000",
    "000", "000", "000", "000", "000", "000", "000", "000", "000", "000",
    "000", "000", "000", "000", "000", "000", "000", "000", "000", "000",
    "000", "000", "000", "000", "000", "000", "000", "000", "000", "000",
    "000", "000", "000", "000", "000", "000", "000", "000", "000", "000",
    "000", "000", "000", "000", "000", "000", "000", "000", "000", "000"
]



/*
Assembler is probably not the best name for this section as its the name of the whole proccess
but I couldnt think of a better name - this section converts the list of Instruction generated
in lexer.js by Lexer and InstructionGenerator into machine code in denary - e.g. INP becomes 901
*/
export class Assembler {
    constructor(instructions) {
        this.instructions = instructions;
        this.position = -1
        this.currentInstruction = null
        this.advance()
    }

    advance() {
        this.position += 1
        if (this.position < this.instructions.length) {
            this.currentInstruction = this.instructions[this.position]
        } else {
            this.currentInstruction = null;
        }
    }

    static format(value, places = 3) { // Integers only - for now
        value = String(value)

        /* places is here to allow it to be to 2 or 3, 2 might be needed for branching, e.g.
        when the memory location could be 1 and it needs to do "6" + "01" */
        while (value.length < places) {
            value = "0" + value
        }

        return value
    }

    findMemoryLocation(symbolicAddress, mode) {
        // Mode can either be: VAR BRANCH
        for (let x = 0; x < this.instructions.length; x++) {
            if (mode === "BRANCH") {
                if (this.instructions[x].branchFrom === symbolicAddress) {
                    return this.instructions[x].memoryLocation;
                }
            } else if (mode === "VAR" && this.instructions[x] instanceof AssignmentInstruction) {
                if (this.instructions[x].variable === symbolicAddress) {
                    return this.instructions[x].memoryLocation;
                }
            }
        }
        return "EE"
    }

    convert() {

        while (this.currentInstruction !== null) {
            if (this.currentInstruction instanceof SystemInstruction) {
                MEMORY[this.currentInstruction.memoryLocation] = INSTRUCTION_TABLE[this.currentInstruction.instruction]
                this.advance()
            } else if (this.currentInstruction instanceof AssignmentInstruction) {
                MEMORY[this.currentInstruction.memoryLocation] = Assembler.format(this.currentInstruction.value)
                this.advance()
            } else if (this.currentInstruction instanceof BranchInstruction) {
                let branchLocation = this.findMemoryLocation(this.currentInstruction.branchTo, "BRANCH")
                if (branchLocation == "EE") {
                    MEMORY[this.currentInstruction.memoryLocation] = "400"
                } else {
                    let formatted = INSTRUCTION_TABLE[this.currentInstruction.instruction] + Assembler.format(branchLocation, 2)
                    MEMORY[this.currentInstruction.memoryLocation] = formatted
                }
                this.advance()
            } else if (this.currentInstruction instanceof OperatorInstruction) {
                let varLocation = this.findMemoryLocation(this.currentInstruction.variable, "VAR")
                if (varLocation == "EE") {
                    MEMORY[this.currentInstruction.memoryLocation] = "400"
                } else {
                    let formatted = INSTRUCTION_TABLE[this.currentInstruction.instruction] + Assembler.format(varLocation, 2)
                    MEMORY[this.currentInstruction.memoryLocation] = formatted
                }
                this.advance()
            } else {
                MEMORY[this.currentInstruction.memoryLocation] = "401"
                this.advance()
            }
        }
    }
}

