// The door of the engine: everything else in this Spoon uses the engine through this file only.
//
// The engine is a small game AI in two dimensions, for things that decide and move. It knows
// nothing of drawing, of screens or of `hs`. Its classes have the names, the methods and the
// formulas of Yuka (https://github.com/Mugen87/yuka), as far as they go, so that Yuka can take
// its place. README.md says how, and where the two differ.

"use strict"

const { Vector } = require("./vector.js")
const { GameEntity } = require("./game-entity.js")
const { MovingEntity } = require("./moving-entity.js")
const { Vehicle } = require("./vehicle.js")
const { EntityManager } = require("./entity-manager.js")
const { State, StateMachine } = require("./state-machine.js")
const { SteeringBehavior, SteeringManager } = require("./steering.js")
const { SeparationBehavior } = require("./behaviors/separation.js")
const { AlignmentBehavior } = require("./behaviors/alignment.js")
const { CohesionBehavior } = require("./behaviors/cohesion.js")
const { SeekBehavior } = require("./behaviors/seek.js")
const { FleeBehavior } = require("./behaviors/flee.js")

exports.Vector = Vector
exports.GameEntity = GameEntity
exports.MovingEntity = MovingEntity
exports.Vehicle = Vehicle
exports.EntityManager = EntityManager
exports.State = State
exports.StateMachine = StateMachine
exports.SteeringBehavior = SteeringBehavior
exports.SteeringManager = SteeringManager
exports.SeparationBehavior = SeparationBehavior
exports.AlignmentBehavior = AlignmentBehavior
exports.CohesionBehavior = CohesionBehavior
exports.SeekBehavior = SeekBehavior
exports.FleeBehavior = FleeBehavior
