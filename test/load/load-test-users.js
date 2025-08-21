/**
 * 🚀 API RPG - Load Test Script
 *
 * This script creates 100 characters and performs random operations:
 * - Creates 100 characters via POST
 * - Randomly selects 20 users for name updates
 * - Randomly selects 20 users for status updates
 * - Randomly selects 20 users for attribute updates
 * - Randomly selects 20 users for deletion
 *
 * Usage: node test/load/load-test-users.js
 */

const { faker } = require('@faker-js/faker');

// Configuration
const BASE_URL = process.env.API_URL || 'http://localhost:3000';
const TOTAL_USERS = parseInt(process.env.TOTAL_USERS) || 1000;
const PORCENTAGE_OPERATIONS = 25;
const OPERATIONS_PER_TYPE =
  parseInt(process.env.OPERATIONS_PER_TYPE) ||
  Math.ceil((TOTAL_USERS / 100) * PORCENTAGE_OPERATIONS);

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

// Utility functions
const log = (message, color = colors.reset) => {
  console.log(`${color}${message}${colors.reset}`);
};

const logSuccess = (message) => log(`✅ ${message}`, colors.green);
const logError = (message) => log(`❌ ${message}`, colors.red);
const logInfo = (message) => log(`ℹ️  ${message}`, colors.blue);
const logWarning = (message) => log(`⚠️  ${message}`, colors.yellow);

// Wait utility
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Random array selection utility
const getRandomItems = (array, count) => {
  const shuffled = [...array].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

// Generate random character data
const generateCharacterData = () => {
  const vocations = ['knight', 'paladin', 'mage'];
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();

  return {
    name: `${firstName} ${lastName}`,
    vocation: vocations[Math.floor(Math.random() * vocations.length)],
    vitality: faker.number.int({ min: 50, max: 200 }),
    strength: faker.number.int({ min: 5, max: 25 }),
    dexterity: faker.number.int({ min: 5, max: 25 }),
    intelligence: faker.number.int({ min: 5, max: 25 }),
  };
};

// API request helper with error handling
const makeRequest = async (url, options = {}) => {
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP ${response.status}: ${errorText}`);
    }

    return await response.json();
  } catch (error) {
    throw new Error(`Request failed: ${error.message}`);
  }
};

// Create a single character
const createCharacter = async (characterData) => {
  try {
    const result = await makeRequest(`${BASE_URL}/characters`, {
      method: 'POST',
      body: JSON.stringify(characterData),
    });
    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: error.message, data: characterData };
  }
};

// Update character name
const updateCharacterName = async (characterId) => {
  try {
    const newName = `${faker.person.firstName()} ${faker.person.lastName()} (Updated)`;
    const result = await makeRequest(
      `${BASE_URL}/characters/${characterId}/name`,
      {
        method: 'PATCH',
        body: JSON.stringify({ name: newName }),
      },
    );
    return { success: true, data: result, operation: 'name_update', newName };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      characterId,
      operation: 'name_update',
    };
  }
};

// Update character status
const updateCharacterStatus = async (characterId) => {
  try {
    const statuses = ['active', 'inactive', 'banned'];
    const newStatus = statuses[Math.floor(Math.random() * statuses.length)];
    const result = await makeRequest(
      `${BASE_URL}/characters/${characterId}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      },
    );
    return {
      success: true,
      data: result,
      operation: 'status_update',
      newStatus,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      characterId,
      operation: 'status_update',
    };
  }
};

// Update character attributes
const updateCharacterAttributes = async (characterId) => {
  try {
    const newAttributes = {
      vitality: faker.number.int({ min: 50, max: 200 }),
      strength: faker.number.int({ min: 5, max: 25 }),
      dexterity: faker.number.int({ min: 5, max: 25 }),
      intelligence: faker.number.int({ min: 5, max: 25 }),
    };
    const result = await makeRequest(
      `${BASE_URL}/characters/${characterId}/attributes`,
      {
        method: 'PATCH',
        body: JSON.stringify(newAttributes),
      },
    );
    return {
      success: true,
      data: result,
      operation: 'attributes_update',
      newAttributes,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      characterId,
      operation: 'attributes_update',
    };
  }
};

// Delete character
const deleteCharacter = async (characterId) => {
  try {
    const response = await fetch(`${BASE_URL}/characters/${characterId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP ${response.status}: ${errorText}`);
    }

    // DELETE operations typically return empty response, no JSON parsing needed
    return { success: true, characterId, operation: 'delete' };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      characterId,
      operation: 'delete',
    };
  }
};

// Main load test function
const runLoadTest = async () => {
  log(`${colors.bright}🚀 Starting API RPG Load Test${colors.reset}`);
  log(`${colors.cyan}Target: ${BASE_URL}${colors.reset}`);
  log(`${colors.cyan}Users to create: ${TOTAL_USERS}${colors.reset}`);
  log(
    `${colors.cyan}Operations per type: ${OPERATIONS_PER_TYPE}${colors.reset}\n`,
  );

  const startTime = Date.now();
  let createdCharacters = [];
  let results = {
    created: { success: 0, failed: 0 },
    nameUpdates: { success: 0, failed: 0 },
    statusUpdates: { success: 0, failed: 0 },
    attributeUpdates: { success: 0, failed: 0 },
    deletions: { success: 0, failed: 0 },
  };

  // Step 1: Create 100 characters
  logInfo(`Step 1/5: Creating ${TOTAL_USERS} characters...`);

  const characterPromises = [];
  for (let i = 0; i < TOTAL_USERS; i++) {
    const characterData = generateCharacterData();
    characterPromises.push(createCharacter(characterData));

    // Add small delay to avoid overwhelming the server
    if (i > 0 && i % 10 === 0) {
      await wait(50);
    }
  }

  const creationResults = await Promise.all(characterPromises);

  creationResults.forEach((result, index) => {
    if (result.success) {
      createdCharacters.push(result.data);
      results.created.success++;
    } else {
      results.created.failed++;
      logError(`Failed to create character ${index + 1}: ${result.error}`);
    }
  });

  logSuccess(
    `Created ${results.created.success}/${TOTAL_USERS} characters successfully`,
  );

  if (createdCharacters.length === 0) {
    logError('No characters were created successfully. Aborting test.');
    return;
  }

  await wait(500); // Brief pause before operations

  // Step 2: Random name updates
  logInfo('Step 2/5: Performing random name updates...');
  const nameUpdateTargets = getRandomItems(
    createdCharacters,
    Math.min(OPERATIONS_PER_TYPE, createdCharacters.length),
  );

  const nameUpdatePromises = nameUpdateTargets.map((char) =>
    updateCharacterName(char.id),
  );
  const nameUpdateResults = await Promise.all(nameUpdatePromises);

  nameUpdateResults.forEach((result) => {
    if (result.success) {
      results.nameUpdates.success++;
      log(`  ✓ Updated name to: ${result.newName}`, colors.green);
    } else {
      results.nameUpdates.failed++;
      logWarning(`Failed name update: ${result.error}`);
    }
  });

  await wait(500);

  // Step 3: Random status updates
  logInfo('Step 3/5: Performing random status updates...');
  const statusUpdateTargets = getRandomItems(
    createdCharacters,
    Math.min(OPERATIONS_PER_TYPE, createdCharacters.length),
  );

  const statusUpdatePromises = statusUpdateTargets.map((char) =>
    updateCharacterStatus(char.id),
  );
  const statusUpdateResults = await Promise.all(statusUpdatePromises);

  statusUpdateResults.forEach((result) => {
    if (result.success) {
      results.statusUpdates.success++;
      log(`  ✓ Updated status to: ${result.newStatus}`, colors.green);
    } else {
      results.statusUpdates.failed++;
      logWarning(`Failed status update: ${result.error}`);
    }
  });

  await wait(500);

  // Step 4: Random attribute updates
  logInfo('Step 4/5: Performing random attribute updates...');
  const attributeUpdateTargets = getRandomItems(
    createdCharacters,
    Math.min(OPERATIONS_PER_TYPE, createdCharacters.length),
  );

  const attributeUpdatePromises = attributeUpdateTargets.map((char) =>
    updateCharacterAttributes(char.id),
  );
  const attributeUpdateResults = await Promise.all(attributeUpdatePromises);

  attributeUpdateResults.forEach((result) => {
    if (result.success) {
      results.attributeUpdates.success++;
      log(
        `  ✓ Updated attributes: V:${result.newAttributes.vitality} S:${result.newAttributes.strength} D:${result.newAttributes.dexterity} I:${result.newAttributes.intelligence}`,
        colors.green,
      );
    } else {
      results.attributeUpdates.failed++;
      logWarning(`Failed attribute update: ${result.error}`);
    }
  });

  await wait(500);

  // Step 5: Random deletions
  logInfo('Step 5/5: Performing random deletions...');
  const deletionTargets = getRandomItems(
    createdCharacters,
    Math.min(OPERATIONS_PER_TYPE, createdCharacters.length),
  );

  const deletionPromises = deletionTargets.map((char) =>
    deleteCharacter(char.id),
  );
  const deletionResults = await Promise.all(deletionPromises);

  deletionResults.forEach((result) => {
    if (result.success) {
      results.deletions.success++;
      log(`  ✓ Deleted character: ${result.characterId}`, colors.green);
    } else {
      results.deletions.failed++;
      logWarning(`Failed deletion: ${result.error}`);
    }
  });

  // Final results
  const endTime = Date.now();
  const totalTime = (endTime - startTime) / 1000;

  log(`\n${colors.bright}📊 Load Test Results${colors.reset}`);
  log(`${colors.cyan}Total time: ${totalTime.toFixed(2)}s${colors.reset}\n`);

  log(`${colors.yellow}Operation Summary:${colors.reset}`);
  log(
    `  📝 Character Creation: ${results.created.success}✅ / ${results.created.failed}❌`,
  );
  log(
    `  🏷️  Name Updates: ${results.nameUpdates.success}✅ / ${results.nameUpdates.failed}❌`,
  );
  log(
    `  🔄 Status Updates: ${results.statusUpdates.success}✅ / ${results.statusUpdates.failed}❌`,
  );
  log(
    `  ⚡ Attribute Updates: ${results.attributeUpdates.success}✅ / ${results.attributeUpdates.failed}❌`,
  );
  log(
    `  🗑️  Deletions: ${results.deletions.success}✅ / ${results.deletions.failed}❌`,
  );

  const totalOperations = Object.values(results).reduce(
    (acc, curr) => acc + curr.success + curr.failed,
    0,
  );
  const totalSuccess = Object.values(results).reduce(
    (acc, curr) => acc + curr.success,
    0,
  );
  const successRate = ((totalSuccess / totalOperations) * 100).toFixed(2);

  log(
    `\n${colors.magenta}Overall Success Rate: ${successRate}% (${totalSuccess}/${totalOperations})${colors.reset}`,
  );
  log(
    `${colors.magenta}Operations per second: ${(totalOperations / totalTime).toFixed(2)}${colors.reset}`,
  );

  if (totalSuccess === totalOperations) {
    logSuccess('🎉 All operations completed successfully!');
  } else {
    logWarning(
      `⚠️  ${totalOperations - totalSuccess} operations failed. Check logs above for details.`,
    );
  }
};

// Health check before starting
const healthCheck = async () => {
  try {
    await makeRequest(`${BASE_URL}/health`);
    logSuccess('API health check passed');
    return true;
  } catch (error) {
    logError(`API health check failed: ${error.message}`);
    logError('Make sure the API is running on ' + BASE_URL);
    return false;
  }
};

// Main execution
const main = async () => {
  try {
    log(`${colors.bright}🏔️  API RPG Load Test${colors.reset}\n`);

    // Check if API is available
    const isHealthy = await healthCheck();
    if (!isHealthy) {
      process.exit(1);
    }

    await runLoadTest();
  } catch (error) {
    logError(`Load test failed: ${error.message}`);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on('SIGINT', () => {
  log('\n👋 Load test interrupted by user');
  process.exit(0);
});

process.on('SIGTERM', () => {
  log('\n👋 Load test terminated');
  process.exit(0);
});

// Run the load test
main();
