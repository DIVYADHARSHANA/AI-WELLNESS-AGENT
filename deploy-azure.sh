#!/bin/bash

# Azure Container Instances Deployment Script
# Prerequisites: Azure CLI installed and authenticated

set -e

RESOURCE_GROUP="ai-wellness-rg"
REGISTRY_NAME="aiwellnessregistry"
IMAGE_NAME="ai-social-wellness-backend"
LOCATION="eastus"

echo "🔧 Building Docker image..."
docker build -t $IMAGE_NAME:latest ./backend

echo "🏗️ Creating resource group..."
az group create \
  --name $RESOURCE_GROUP \
  --location $LOCATION

echo "🏗️ Creating container registry..."
az acr create \
  --resource-group $RESOURCE_GROUP \
  --name $REGISTRY_NAME \
  --sku Basic

echo "🔐 Building image in Azure Container Registry..."
az acr build \
  --registry $REGISTRY_NAME \
  --image $IMAGE_NAME:latest \
  ./backend

echo "📤 Deploying to Azure Container Instances..."
az container create \
  --resource-group $RESOURCE_GROUP \
  --name ai-wellness-backend \
  --image $REGISTRY_NAME.azurecr.io/$IMAGE_NAME:latest \
  --registry-login-server $REGISTRY_NAME.azurecr.io \
  --environment-variables \
    OPENAI_API_KEY="$OPENAI_API_KEY" \
    MONGODB_URI="$MONGODB_URI" \
    PORT=4000 \
  --ports 4000 \
  --restart-policy OnFailure

echo "✅ Deployment complete!"
echo "Container instance: ai-wellness-backend"
echo "Resource group: $RESOURCE_GROUP"
