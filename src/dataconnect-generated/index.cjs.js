const { queryRef, executeQuery, mutationRef, executeMutation, validateArgs } = require('firebase/data-connect');

const connectorConfig = {
  connector: 'example',
  service: 's1-t6',
  location: 'us-east4'
};
exports.connectorConfig = connectorConfig;

const createUserRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CreateUser');
}
createUserRef.operationName = 'CreateUser';
exports.createUserRef = createUserRef;

exports.createUser = function createUser(dc) {
  return executeMutation(createUserRef(dc));
};

const listExercisesRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListExercises');
}
listExercisesRef.operationName = 'ListExercises';
exports.listExercisesRef = listExercisesRef;

exports.listExercises = function listExercises(dc) {
  return executeQuery(listExercisesRef(dc));
};

const updateExerciseRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpdateExercise', inputVars);
}
updateExerciseRef.operationName = 'UpdateExercise';
exports.updateExerciseRef = updateExerciseRef;

exports.updateExercise = function updateExercise(dcOrVars, vars) {
  return executeMutation(updateExerciseRef(dcOrVars, vars));
};

const listPublicWorkoutRoutinesRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListPublicWorkoutRoutines');
}
listPublicWorkoutRoutinesRef.operationName = 'ListPublicWorkoutRoutines';
exports.listPublicWorkoutRoutinesRef = listPublicWorkoutRoutinesRef;

exports.listPublicWorkoutRoutines = function listPublicWorkoutRoutines(dc) {
  return executeQuery(listPublicWorkoutRoutinesRef(dc));
};
