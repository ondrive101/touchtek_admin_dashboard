"use client"
import React from "react";
import { Card, CardFooter } from "@/components/ui/card";
import { useState } from "react";
import ProjectHeader from "./project-header";
import PageLink from "./page-link";
import Team from "./team";
import ListView from "./list-view";
import Board from "./board";
import Overview from "./overview";


const ProjectLayout = ({ project, session, refetchSprint, filter, setFilter}) => {
  const [activeTab, setActiveTab] = useState("board");
  console.log('project', project)
  return (
    <div>
      <Card className="mb-4 ">
        {/* <ProjectHeader project={project} /> */}
        
        <CardFooter className="gap-x-4 gap-y-3  lg:gap-x-6 pb-0 pt-6 flex-wrap">
          <div className="flex-1">
            <div className="flex flex-wrap justify-between gap-4">
              <div className="text-xl font-medium text-default-950 truncate capitalize">
                {" "}
                {project.title}
              </div>
            </div>
          </div>
          <PageLink activeTab={activeTab} setActiveTab={setActiveTab} />
        </CardFooter>
      </Card>
      {activeTab === "team" && <Team project={project} session={session} />}
      {activeTab === "board" && <Board project={project} session={session} refetchSprint={refetchSprint} filter={filter} setFilter={setFilter}/>}
      {activeTab === "list" && <ListView project={project} session={session} refetchSprint={refetchSprint}/>}
      {activeTab === "overview" && <Overview project={project} session={session} />}
    </div>
  );
};

export default ProjectLayout;
