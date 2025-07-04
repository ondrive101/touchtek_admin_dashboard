"use client";
import React from "react";
import { Card, CardFooter } from "@/components/ui/card";
import { useState } from "react";
import ProjectHeader from "./project-header";
import PageLink from "./page-link";
import Team from "./team";
import ListView from "./list-view";
import Board from "./board";
import Overview from "./overview";
import { Button } from "@/components/ui/button";
import { ArrowBigDownDash, ArrowBigUpDash } from "lucide-react";
import { cn } from "@/lib/utils";

const ProjectLayout = ({
  project,
  session,
  refetchSprint,
  filter,
  setFilter,
}) => {
  const [incomingOutgoing, setIncomingOutgoing] = React.useState("");
  const [activeTab, setActiveTab] = useState("list");
  // console.log("project", project);
  return (
    <div>
      <Card className="mb-4 ">
        {/* <ProjectHeader project={project} /> */}

        <CardFooter className="gap-x-4 gap-y-3  lg:gap-x-6 pb-0 pt-2 flex-wrap">
          <div className="flex-1">
            <div className="flex flex-wrap justify-between gap-4">
              <div className="text-xl font-medium text-default-950 truncate capitalize">
                {" "}
                {project.title}
              </div>
                <div className="flex items-center gap-1 rounded border p-1 bg-muted">
                  <Button
                    variant="ghost"
                    size="xs"
                    className={cn(
                      "px-2 text-xs",
                      incomingOutgoing === "incoming" && "bg-primary text-white"
                    )}
                    onClick={() =>
                      setIncomingOutgoing((prev) =>
                        prev === "incoming" ? "" : "incoming"
                      )
                    }
                  >
                    <ArrowBigDownDash className="w-4 h-4 mr-1" />
                    Incoming
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    className={cn(
                      "px-2 text-xs",
                      incomingOutgoing === "outgoing" && "bg-primary text-white"
                    )}
                    onClick={() =>
                      setIncomingOutgoing((prev) =>
                        prev === "outgoing" ? "" : "outgoing"
                      )
                    }
                  >
                    <ArrowBigUpDash className="w-4 h-4 mr-1" />
                    Outgoing
                  </Button>
                </div>
            </div>
          </div>
          <PageLink activeTab={activeTab} setActiveTab={setActiveTab} />
        </CardFooter>
      </Card>
      {activeTab === "team" && <Team project={project} session={session} />}
      {activeTab === "board" && (
        <Board
          project={project}
          session={session}
          refetchSprint={refetchSprint}
          filter={filter}
          setFilter={setFilter}
          incomingOutgoing={incomingOutgoing}
          setIncomingOutgoing={setIncomingOutgoing}
        />
      )}
      {activeTab === "list" && (
        <ListView
          project={project}
          session={session}
          refetchSprint={refetchSprint}
          incomingOutgoing={incomingOutgoing}
          setIncomingOutgoing={setIncomingOutgoing}
        />
      )}
      {activeTab === "overview" && (
        <Overview project={project} session={session} />
      )}
    </div>
  );
};

export default ProjectLayout;
